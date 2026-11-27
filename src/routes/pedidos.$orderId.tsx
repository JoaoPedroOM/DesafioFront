import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '@/components/layout/page-placeholder'
import { requireAuth } from '@/lib/require-auth'

export const Route = createFileRoute('/pedidos/$orderId')({
  beforeLoad: requireAuth,
  component: () => <PagePlaceholder title="Confirmação de pedido" />,
})
