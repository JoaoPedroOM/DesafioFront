import { delay, http, HttpResponse } from 'msw'
import {
  walletProviders,
  type ApiError,
  type ConnectWalletInput,
  type CreateOrderInput,
  type Order,
  type WalletConnection,
} from '@/types/api'
import { db, persist, type MockOrder } from '../db'
import { publishNft } from '../nft-events'
import { publish } from '../realtime'
import { getScenario } from '../scenario'
import { authenticate, unauthorized } from '../session'
import { usernamePattern } from '../users'
import { text, validationError } from '../validation'
import { parseWallet } from '../wallet-rules'
import { availableFor, cartFor, toCart, touch } from './cart'

const processingMs = 2000
const timeoutDelayMs = 12_000
const maxNoteLength = 280

function error(status: number, body: ApiError) {
  return HttpResponse.json(body, { status })
}

function toOrder(order: MockOrder): Order {
  const { id, status, items, coupon, quote, buyer, provider, failureReason, transactionHash } =
    order
  const { createdAt, updatedAt, version } = order
  return {
    id,
    status,
    items,
    coupon,
    quote,
    buyer,
    provider,
    failureReason,
    transactionHash,
    createdAt,
    updatedAt,
    version,
  }
}

function finish(order: MockOrder, status: 'confirmado' | 'recusado', reason: string | null) {
  order.status = status
  order.failureReason = reason
  order.updatedAt = new Date().toISOString()
  order.version += 1
  publish('order.updated', order.id, order.version, toOrder(order), order.userId)
}

function settle(order: MockOrder) {
  if (order.status !== 'pendente') return
  if (Date.now() - Date.parse(order.createdAt) < processingMs) return

  if (order.outcome === 'recusado') {
    finish(order, 'recusado', 'O pagamento foi recusado pela carteira.')
  } else if (order.items.some((item) => availableFor(item) < item.quantity)) {
    finish(order, 'recusado', 'Uma das edições esgotou durante o pagamento.')
  } else {
    const touched = new Set<string>()
    order.items.forEach((item) => {
      const nft = db.nfts.find((entry) => entry.id === item.nftId)
      const edition = nft?.editions.find((entry) => entry.kind === item.edition)
      if (!nft || !edition) return
      edition.available -= item.quantity
      if (!touched.has(nft.id)) nft.version += 1
      touched.add(nft.id)
    })
    const cart = cartFor({ userId: order.userId, cartId: null })
    cart.items = cart.items.filter(
      (entry) =>
        !order.items.some((item) => item.nftId === entry.nftId && item.edition === entry.edition),
    )
    cart.couponCode = null
    touch(cart)
    order.transactionHash = `0x${[...crypto.getRandomValues(new Uint8Array(32))].map((byte) => byte.toString(16).padStart(2, '0')).join('')}`
    finish(order, 'confirmado', null)
    db.nfts.filter((nft) => touched.has(nft.id)).forEach(publishNft)
  }
  persist()
}

const resumeDelayMs = 1000

export function resumePendingOrders() {
  db.orders
    .filter((order) => order.status === 'pendente')
    .forEach((order) => {
      const remaining = Date.parse(order.createdAt) + processingMs + 50 - Date.now()
      setTimeout(() => settle(order), Math.max(resumeDelayMs, remaining))
    })
}

export const orderHandlers = [
  http.post('/api/wallet/connection', async ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const input = (await request.json()) as Partial<ConnectWalletInput>
    const provider = walletProviders.find((item) => item === input.provider)
    if (!provider) return validationError({ provider: 'Escolha uma carteira.' })
    if (getScenario() === 'carteira-recusada') {
      return error(403, { code: 'FORBIDDEN', message: 'A conexão foi recusada na carteira.' })
    }
    const body: WalletConnection = { provider, connectedAt: new Date().toISOString() }
    return HttpResponse.json(body)
  }),

  http.delete('/api/wallet/connection', ({ request }) => {
    if (!authenticate(request)) return unauthorized()
    return new HttpResponse(null, { status: 204 })
  }),

  http.post('/api/orders', async ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const key = request.headers.get('Idempotency-Key')?.trim() ?? ''
    if (!key) {
      return error(400, { code: 'VALIDATION_ERROR', message: 'Chave de idempotência ausente.' })
    }

    const input = (await request.json()) as Partial<CreateOrderInput>
    const raw = (input.buyer ?? {}) as Partial<Record<string, unknown>>
    const parsed = parseWallet(raw)
    const username = text(raw.username).toLowerCase()
    const note = text(raw.note)
    const provider = walletProviders.find((item) => item === input.provider)
    const quoteTotal = text(input.quoteTotal)
    const fields = { ...parsed.fields }
    if (!usernamePattern.test(username)) {
      fields.username = 'Use de 3 a 20 caracteres: letras minúsculas, números ou _.'
    }
    if (note.length > maxNoteLength) {
      fields.note = `Use no máximo ${maxNoteLength} caracteres.`
    }
    if (!provider) fields.provider = 'Escolha uma carteira.'
    if (!parsed.wallet || !provider || Object.keys(fields).length) return validationError(fields)

    const buyer = { ...parsed.wallet, username, note }
    const payload = JSON.stringify({ buyer, provider, quoteTotal })

    const existing = db.orders.find(
      (order) => order.userId === auth.user.id && order.idempotencyKey === key,
    )
    if (existing) {
      if (existing.payload !== payload) {
        return error(409, {
          code: 'CONFLICT',
          message: 'Esta tentativa de pagamento já foi usada com outros dados.',
        })
      }
      settle(existing)
      return HttpResponse.json(toOrder(existing))
    }

    const pending = db.orders.filter(
      (order) => order.userId === auth.user.id && order.status === 'pendente',
    )
    pending.forEach(settle)
    if (pending.some((order) => order.status === 'pendente')) {
      return error(409, {
        code: 'CONFLICT',
        message: 'Você já tem um pagamento em processamento. Aguarde a confirmação.',
      })
    }

    const cart = cartFor({ userId: auth.user.id, cartId: null })
    const current = toCart(cart)
    if (current.items.length === 0) {
      return error(400, { code: 'VALIDATION_ERROR', message: 'Seu carrinho está vazio.' })
    }
    const missing = current.items.find((item) => item.quantity > item.available)
    if (missing) {
      return error(409, {
        code: 'CONFLICT',
        message: `${missing.name} não tem mais a quantidade escolhida. Revise o carrinho.`,
      })
    }
    if (current.quote.total !== quoteTotal) {
      return error(409, {
        code: 'QUOTE_CHANGED',
        message: 'Os valores do pedido mudaram. Confira o novo total antes de pagar.',
      })
    }

    const now = new Date().toISOString()
    const order: MockOrder = {
      id: `ped-${crypto.randomUUID().slice(0, 8)}`,
      userId: auth.user.id,
      idempotencyKey: key,
      payload,
      outcome: getScenario() === 'pagamento-recusado' ? 'recusado' : 'confirmado',
      status: 'pendente',
      items: current.items.map((item) => ({
        nftId: item.nftId,
        name: item.name,
        image: item.image,
        tokenId: item.tokenId,
        edition: item.edition,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
      coupon: current.coupon,
      quote: current.quote,
      buyer,
      provider,
      failureReason: null,
      transactionHash: null,
      createdAt: now,
      updatedAt: now,
      version: 1,
    }
    db.orders.push(order)
    persist()
    setTimeout(() => settle(order), processingMs + 50)

    if (getScenario() === 'timeout-pedido') await delay(timeoutDelayMs)
    return HttpResponse.json(toOrder(order), { status: 201 })
  }),

  http.get('/api/orders/:orderId', ({ request, params }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const order = db.orders.find((item) => item.id === params.orderId)
    if (!order || order.userId !== auth.user.id) {
      return error(404, { code: 'NOT_FOUND', message: 'Pedido não encontrado.' })
    }
    settle(order)
    return HttpResponse.json(toOrder(order))
  }),
]
