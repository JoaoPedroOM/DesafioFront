import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '@/components/layout/page-placeholder'

export const Route = createFileRoute('/pedidos/$orderId')({
  component: () => <PagePlaceholder title="Confirmação de pedido" />,
})
