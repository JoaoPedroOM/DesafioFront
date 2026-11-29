import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { cartKey } from '@/api/cart'
import { createOrder, orderKeys } from '@/api/orders'
import { apiError, isTimeout } from '@/lib/api'
import { clearAttempt, readAttempt, saveAttempt } from '@/lib/checkout-attempt'
import type { CreateOrderInput } from '@/types/api'

export function isUnknownOutcome(error: unknown) {
  if (isTimeout(error)) return true
  if (!axios.isAxiosError(error)) return false
  return !error.response || error.response.status >= 500
}

export function usePlaceOrder(userId: string) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (input: CreateOrderInput) => {
      const payload = JSON.stringify(input)
      const stored = readAttempt(userId)
      const attempt = stored?.payload === payload ? stored : { payload, key: crypto.randomUUID() }
      saveAttempt(userId, attempt)
      return createOrder({ input, key: attempt.key })
    },
    retry: (count, error) => count < 2 && isTimeout(error),
    onSuccess: (order) => queryClient.setQueryData(orderKeys.detail(order.id), order),
    onError: (error) => {
      if (!isUnknownOutcome(error)) clearAttempt(userId)
      if (apiError(error)?.code === 'QUOTE_CHANGED') {
        void queryClient.invalidateQueries({ queryKey: cartKey })
      }
    },
  })

  const finish = () => clearAttempt(userId)

  const restart = () => {
    clearAttempt(userId)
    mutation.reset()
  }

  return { ...mutation, finish, restart }
}
