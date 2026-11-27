import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQuery } from '@/api/auth'
import { AuthPage } from '@/components/auth/auth-layout'
import { validateAuthSearch } from '@/lib/auth-search'

export const Route = createFileRoute('/login')({
  validateSearch: validateAuthSearch,
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery())
    if (session) throw redirect({ href: search.redirect ?? '/', replace: true })
  },
  component: LoginPage,
})

function LoginPage() {
  return <AuthPage mode="login" search={Route.useSearch()} />
}
