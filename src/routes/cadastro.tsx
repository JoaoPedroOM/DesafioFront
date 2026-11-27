import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQuery } from '@/api/auth'
import { AuthPage } from '@/components/auth/auth-layout'
import { validateAuthSearch } from '@/lib/auth-search'

export const Route = createFileRoute('/cadastro')({
  validateSearch: validateAuthSearch,
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery())
    if (session) throw redirect({ href: search.redirect ?? '/', replace: true })
  },
  component: RegisterPage,
})

function RegisterPage() {
  return <AuthPage mode="register" search={Route.useSearch()} />
}
