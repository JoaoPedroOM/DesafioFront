import { useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cartKey } from '@/api/cart'
import { createOrder, orderKeys } from '@/api/orders'
import { apiError, isTimeout } from '@/lib/api'
import type { CreateOrderInput } from '@/types/api'

export function usePlaceOrder() {
  const queryClient = useQueryClient()
  const attempt = useRef<{ payload: string; key: string } | null>(null)

  const mutation = useMutation({
    mutationFn: (input: CreateOrderInput) => {
      const payload = JSON.stringify(input)
      if (attempt.current?.payload !== payload) {
        attempt.current = { payload, key: crypto.randomUUID() }
      }
      return createOrder({ input, key: attempt.current.key })
    },
    retry: (count, error) => count < 2 && isTimeout(error),
    onSuccess: (order) => queryClient.setQueryData(orderKeys.detail(order.id), order),
    onError: (error) => {
      if (apiError(error)?.code === 'QUOTE_CHANGED') {
        void queryClient.invalidateQueries({ queryKey: cartKey })
      }
    },
  })

  const restart = () => {
    attempt.current = null
    mutation.reset()
  }

  return { ...mutation, restart }
}
