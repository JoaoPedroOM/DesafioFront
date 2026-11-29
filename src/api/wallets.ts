import { queryOptions } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { WalletInput, Wallets, WalletSlot } from '@/types/api'

export const walletsKey = ['wallets'] as const

export function walletsQuery() {
  return queryOptions({
    queryKey: walletsKey,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Wallets>('/wallets', { signal })
      return data
    },
  })
}

export async function saveWallet({ slot, input }: { slot: WalletSlot; input: WalletInput }) {
  const { data } = await api.put<Wallets>(`/wallets/${slot}`, input)
  return data
}
