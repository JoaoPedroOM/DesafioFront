import type { QueryClient } from '@tanstack/react-query'

const publicKeys = ['nfts', 'session']

export function clearPrivateQueries(queryClient: QueryClient) {
  queryClient.removeQueries({
    predicate: (query) => !publicKeys.includes(String(query.queryKey[0])),
  })
}
