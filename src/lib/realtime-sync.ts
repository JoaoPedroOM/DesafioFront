import type { QueryClient } from '@tanstack/react-query'
import { cartKey } from '@/api/cart'
import { nftKeys } from '@/api/nfts'
import { orderKeys } from '@/api/orders'
import type {
  Cart,
  Highlights,
  Nft,
  NftListResponse,
  NftUpdate,
  Order,
  RealtimeEvent,
} from '@/types/api'
import { pushCartNotice } from './cart-notices'
import { formatEth } from './format'

const maxSeen = 500

const fetching = {
  predicate: (query: { state: { fetchStatus: string } }) => query.state.fetchStatus === 'fetching',
}

function patch(nft: Nft, update: NftUpdate): Nft {
  if (nft.id !== update.id || nft.version >= update.version) return nft
  return { ...nft, price: update.price, editions: update.editions, version: update.version }
}

function cartMessage(cart: Cart, update: NftUpdate) {
  const items = cart.items.filter((item) => item.nftId === update.id)
  if (items.length === 0) return null
  const [first] = items
  if (first.unitPrice !== update.price) {
    return `O preço de ${first.name} mudou de ${formatEth(first.unitPrice)} para ${formatEth(update.price)}. O resumo foi atualizado.`
  }
  const short = items.find(
    (item) =>
      (update.editions.find((edition) => edition.kind === item.edition)?.available ?? 0) <
      item.quantity,
  )
  if (short) return `${short.name} não tem mais a quantidade escolhida. Revise o carrinho.`
  return null
}

export function createRealtimeSync(queryClient: QueryClient) {
  const seen: string[] = []
  const versions = new Map<string, number>()

  const accept = (event: RealtimeEvent<unknown>) => {
    if (seen.includes(event.id)) return false
    seen.push(event.id)
    if (seen.length > maxSeen) seen.shift()
    const key = `${event.type}:${event.resourceId}`
    if (event.version <= (versions.get(key) ?? 0)) return false
    versions.set(key, event.version)
    return true
  }

  const onNft = (event: RealtimeEvent<NftUpdate>) => {
    if (!accept(event)) return
    const update = event.data
    queryClient.setQueryData<Nft>(nftKeys.detail(update.id), (nft) => nft && patch(nft, update))
    queryClient.setQueriesData<NftListResponse>({ queryKey: [...nftKeys.all, 'list'] }, (data) =>
      data ? { ...data, items: data.items.map((nft) => patch(nft, update)) } : data,
    )
    queryClient.setQueriesData<Nft[]>({ queryKey: [...nftKeys.all, 'related'] }, (data) =>
      data?.map((nft) => patch(nft, update)),
    )
    queryClient.setQueryData<Highlights>(nftKeys.highlights(), (data) =>
      data
        ? {
            carousel: data.carousel.map((nft) => patch(nft, update)),
            featured: patch(data.featured, update),
          }
        : data,
    )
    void queryClient.invalidateQueries({ queryKey: nftKeys.all, ...fetching })
    const cart = queryClient.getQueryData<Cart>(cartKey)
    if (cart?.items.some((item) => item.nftId === update.id)) {
      const message = cartMessage(cart, update)
      if (message) pushCartNotice({ nftId: update.id, message })
      void queryClient.invalidateQueries({ queryKey: cartKey })
    }
  }

  const onOrder = (event: RealtimeEvent<Order>) => {
    if (!accept(event)) return
    const key = orderKeys.detail(event.data.id)
    const current = queryClient.getQueryData<Order>(key)
    if (!current || current.version >= event.data.version) return
    queryClient.setQueryData(key, event.data)
    void queryClient.invalidateQueries({ queryKey: key, ...fetching })
  }

  const reconcile = () => {
    void queryClient.invalidateQueries({ queryKey: nftKeys.all })
    void queryClient.invalidateQueries({ queryKey: cartKey })
    void queryClient.invalidateQueries({ queryKey: orderKeys.all })
  }

  const resetOrders = () => {
    for (const key of versions.keys()) {
      if (key.startsWith('order.updated:')) versions.delete(key)
    }
  }

  return { onNft, onOrder, reconcile, resetOrders }
}
