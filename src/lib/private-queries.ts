import type { QueryClient } from '@tanstack/react-query'
import { cartKey } from '@/api/cart'

const publicKeys = ['nfts', 'session', 'cart']

export function clearPrivateQueries(queryClient: QueryClient) {
  queryClient.removeQueries({
    predicate: (query) => !publicKeys.includes(String(query.queryKey[0])),
  })
  void queryClient.resetQueries({ queryKey: cartKey })
}
