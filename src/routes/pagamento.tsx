import { createFileRoute } from '@tanstack/react-router'
import { CheckoutPage } from '@/components/checkout/checkout-page'
import { requireAuth } from '@/lib/require-auth'

export const Route = createFileRoute('/pagamento')({
  beforeLoad: requireAuth,
  component: CheckoutPage,
})
