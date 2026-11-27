import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '@/components/layout/page-placeholder'

export const Route = createFileRoute('/carteiras')({
  component: () => <PagePlaceholder title="Carteiras" />,
})
