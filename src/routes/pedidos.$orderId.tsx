import { createFileRoute } from '@tanstack/react-router'
import { OrderPage } from '@/components/order/order-page'
import { requireAuth } from '@/lib/require-auth'

export const Route = createFileRoute('/pedidos/$orderId')({
  beforeLoad: requireAuth,
  component: OrderRoute,
})

function OrderRoute() {
  const { orderId } = Route.useParams()
  return <OrderPage key={orderId} orderId={orderId} />
}
