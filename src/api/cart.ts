import { queryOptions } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { clearCartMergePending, getCartId, isCartMergePending } from '@/lib/cart-id'
import { getToken } from '@/lib/session-token'
import type {
  AddCartItemInput,
  Cart,
  CouponInput,
  MergeCartInput,
  UpdateCartItemInput,
} from '@/types/api'

export const cartKey = ['cart'] as const

export function cartQuery() {
  return queryOptions({
    queryKey: cartKey,
    queryFn: async ({ signal }) => {
      if (getToken() && isCartMergePending()) {
        const merged = await mergeGuestCart()
        clearCartMergePending()
        return merged
      }
      const { data } = await api.get<Cart>('/cart', { signal })
      return data
    },
  })
}

export async function addCartItem(input: AddCartItemInput) {
  const { data } = await api.post<Cart>('/cart/items', input)
  return data
}

export async function updateCartItem({ id, quantity }: UpdateCartItemInput & { id: string }) {
  const input: UpdateCartItemInput = { quantity }
  const { data } = await api.patch<Cart>(`/cart/items/${id}`, input)
  return data
}

export async function removeCartItem(id: string) {
  const { data } = await api.delete<Cart>(`/cart/items/${id}`)
  return data
}

export async function applyCoupon(code: string) {
  const input: CouponInput = { code }
  const { data } = await api.put<Cart>('/cart/coupon', input)
  return data
}

export async function removeCoupon() {
  const { data } = await api.delete<Cart>('/cart/coupon')
  return data
}

export async function mergeGuestCart() {
  const input: MergeCartInput = { cartId: getCartId() }
  const { data } = await api.post<Cart>('/cart/merge', input)
  return data
}
