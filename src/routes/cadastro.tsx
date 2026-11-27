import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '@/components/layout/page-placeholder'

export const Route = createFileRoute('/cadastro')({
  component: () => <PagePlaceholder title="Cadastro" />,
})
