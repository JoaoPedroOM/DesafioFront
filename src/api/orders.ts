import { queryOptions } from '@tanstack/react-query'
import { api, isNotFound } from '@/lib/api'
import type {
  ConnectWalletInput,
  CreateOrderInput,
  Order,
  WalletConnection,
  WalletProvider,
} from '@/types/api'

export const orderKeys = {
  all: ['orders'] as const,
  detail: (orderId: string) => [...orderKeys.all, orderId] as const,
}

export function orderQuery(orderId: string) {
  return queryOptions({
    queryKey: orderKeys.detail(orderId),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Order>(`/orders/${orderId}`, { signal })
      return data
    },
    refetchInterval: (query) => (query.state.data?.status === 'pendente' ? 10_000 : false),
    retry: (count, error) => !isNotFound(error) && count < 1,
  })
}

export async function createOrder({ input, key }: { input: CreateOrderInput; key: string }) {
  const { data } = await api.post<Order>('/orders', input, {
    headers: { 'Idempotency-Key': key },
  })
  return data
}

export async function connectWallet(provider: WalletProvider) {
  const input: ConnectWalletInput = { provider }
  const { data } = await api.post<WalletConnection>('/wallet/connection', input)
  return data
}

export async function disconnectWallet() {
  await api.delete('/wallet/connection')
}
