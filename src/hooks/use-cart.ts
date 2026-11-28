import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cartKey } from '@/api/cart'
import type { Cart } from '@/types/api'

export function useCartMutation<TInput>(mutationFn: (input: TInput) => Promise<Cart>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    scope: { id: 'cart' },
    onSuccess: (cart) => queryClient.setQueryData(cartKey, cart),
  })
}
