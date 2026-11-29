import { http, HttpResponse } from 'msw'
import type {
  AddCartItemInput,
  ApiError,
  Cart,
  CouponInput,
  MergeCartInput,
  Network,
  UpdateCartItemInput,
} from '@/types/api'
import { db, persist, type MockCart, type MockCartItem } from '../db'
import { fromUnits, toUnits } from '../eth'
import { authenticate, readToken, unauthorized } from '../session'

const networkFees: Record<Network, string> = {
  ethereum: '0.012',
  polygon: '0.002',
  solana: '0.002',
}

const cartIdPattern = /^[0-9a-f-]{36}$/

type Owner = { userId: string | null; cartId: string | null }

function error(status: number, body: ApiError) {
  return HttpResponse.json(body, { status })
}

function findOwner(request: Request): Owner | 'expired' | null {
  const auth = authenticate(request)
  if (auth) return { userId: auth.user.id, cartId: null }
  if (readToken(request)) return 'expired'
  const cartId = request.headers.get('X-Cart-Id')
  return cartId && cartIdPattern.test(cartId) ? { userId: null, cartId } : null
}

export function cartFor(owner: Owner) {
  let cart = owner.userId
    ? db.carts.find((item) => item.userId === owner.userId)
    : db.carts.find((item) => item.userId === null && item.id === owner.cartId)
  if (!cart) {
    cart = {
      id: owner.cartId ?? crypto.randomUUID(),
      userId: owner.userId,
      items: [],
      couponCode: null,
      version: 0,
    }
    db.carts.push(cart)
  }
  return cart
}

export function availableFor(item: Pick<MockCartItem, 'nftId' | 'edition'>) {
  const nft = db.nfts.find((entry) => entry.id === item.nftId)
  return nft?.editions.find((edition) => edition.kind === item.edition)?.available ?? 0
}

export function touch(cart: MockCart) {
  cart.version += 1
  persist()
}

export function toCart(cart: MockCart): Cart {
  const lines = cart.items.flatMap((item) => {
    const nft = db.nfts.find((entry) => entry.id === item.nftId)
    if (!nft) return []
    const lineTotal = toUnits(nft.price) * BigInt(item.quantity)
    return [
      {
        network: nft.network,
        lineTotal,
        item: {
          id: item.id,
          nftId: nft.id,
          name: nft.name,
          image: nft.image,
          tokenId: nft.tokenId,
          edition: item.edition,
          quantity: item.quantity,
          available: availableFor(item),
          unitPrice: nft.price,
          lineTotal: fromUnits(lineTotal),
        },
      },
    ]
  })
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0n)
  const coupon = db.coupons.find((item) => item.code === cart.couponCode)
  const discount = coupon ? (subtotal * BigInt(coupon.percent)) / 100n : 0n
  const networkFee = [...new Set(lines.map((line) => line.network))].reduce(
    (sum, network) => sum + toUnits(networkFees[network]),
    0n,
  )
  return {
    items: lines.map((line) => line.item),
    coupon: coupon ? { code: coupon.code, percent: coupon.percent } : null,
    quote: {
      subtotal: fromUnits(subtotal),
      discount: fromUnits(discount),
      networkFee: fromUnits(networkFee),
      total: fromUnits(subtotal - discount + networkFee),
    },
    version: cart.version,
  }
}

function withCart(request: Request, handle: (cart: MockCart) => Response) {
  const owner = findOwner(request)
  if (owner === 'expired') return unauthorized()
  if (!owner) return error(400, { code: 'VALIDATION_ERROR', message: 'Carrinho não identificado.' })
  return handle(cartFor(owner))
}

function isQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1
}

function unavailable(available: number) {
  return error(409, {
    code: 'CONFLICT',
    message:
      available > 0
        ? `Quantidade indisponível. Restam ${available} nesta edição.`
        : 'Esta edição está esgotada.',
  })
}

function invalidCoupon(message: string) {
  return error(400, { code: 'VALIDATION_ERROR', message, fields: { code: message } })
}

export const cartHandlers = [
  http.get('/api/cart', ({ request }) =>
    withCart(request, (cart) => HttpResponse.json(toCart(cart))),
  ),

  http.post('/api/cart/items', async ({ request }) => {
    const input = (await request.json()) as Partial<AddCartItemInput>
    return withCart(request, (cart) => {
      const nft = db.nfts.find((item) => item.id === input.nftId)
      if (!nft) return error(404, { code: 'NOT_FOUND', message: 'NFT não encontrado.' })
      const edition = nft.editions.find((item) => item.kind === input.edition)
      if (!edition || !isQuantity(input.quantity)) {
        return error(400, { code: 'VALIDATION_ERROR', message: 'Edição ou quantidade inválida.' })
      }
      const existing = cart.items.find(
        (item) => item.nftId === nft.id && item.edition === edition.kind,
      )
      const quantity = (existing?.quantity ?? 0) + input.quantity
      if (quantity > edition.available) return unavailable(edition.available)
      if (existing) existing.quantity = quantity
      else {
        cart.items.push({
          id: crypto.randomUUID(),
          nftId: nft.id,
          edition: edition.kind,
          quantity,
        })
      }
      touch(cart)
      return HttpResponse.json(toCart(cart), { status: 201 })
    })
  }),

  http.patch('/api/cart/items/:itemId', async ({ request, params }) => {
    const input = (await request.json()) as Partial<UpdateCartItemInput>
    return withCart(request, (cart) => {
      const item = cart.items.find((entry) => entry.id === params.itemId)
      if (!item) return error(404, { code: 'NOT_FOUND', message: 'Item não encontrado.' })
      if (!isQuantity(input.quantity)) {
        return error(400, { code: 'VALIDATION_ERROR', message: 'Quantidade inválida.' })
      }
      const available = availableFor(item)
      if (input.quantity > available) return unavailable(available)
      item.quantity = input.quantity
      touch(cart)
      return HttpResponse.json(toCart(cart))
    })
  }),

  http.delete('/api/cart/items/:itemId', ({ request, params }) =>
    withCart(request, (cart) => {
      cart.items = cart.items.filter((item) => item.id !== params.itemId)
      touch(cart)
      return HttpResponse.json(toCart(cart))
    }),
  ),

  http.put('/api/cart/coupon', async ({ request }) => {
    const input = (await request.json()) as Partial<CouponInput>
    const code = typeof input.code === 'string' ? input.code.trim().toUpperCase() : ''
    return withCart(request, (cart) => {
      if (!code) return invalidCoupon('Informe um código promocional.')
      const coupon = db.coupons.find((item) => item.code === code)
      if (!coupon) return invalidCoupon('Cupom inválido.')
      if (Date.parse(coupon.expiresAt) <= Date.now()) return invalidCoupon('Este cupom expirou.')
      cart.couponCode = coupon.code
      touch(cart)
      return HttpResponse.json(toCart(cart))
    })
  }),

  http.delete('/api/cart/coupon', ({ request }) =>
    withCart(request, (cart) => {
      cart.couponCode = null
      touch(cart)
      return HttpResponse.json(toCart(cart))
    }),
  ),

  http.post('/api/cart/merge', async ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const input = (await request.json()) as Partial<MergeCartInput>
    const cart = cartFor({ userId: auth.user.id, cartId: null })
    const guest = db.carts.find((item) => item.userId === null && item.id === input.cartId)
    if (guest) {
      guest.items.forEach((guestItem) => {
        const existing = cart.items.find(
          (item) => item.nftId === guestItem.nftId && item.edition === guestItem.edition,
        )
        const quantity = Math.min(
          (existing?.quantity ?? 0) + guestItem.quantity,
          availableFor(guestItem),
        )
        if (quantity < 1) return
        if (existing) existing.quantity = quantity
        else cart.items.push({ ...guestItem, id: crypto.randomUUID(), quantity })
      })
      cart.couponCode = cart.couponCode ?? guest.couponCode
      db.carts = db.carts.filter((item) => item !== guest)
      touch(cart)
    }
    return HttpResponse.json(toCart(cart))
  }),
]
