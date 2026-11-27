import type { QueryClient } from '@tanstack/react-query'
import { redirect } from '@tanstack/react-router'
import { sessionQuery } from '@/api/auth'
import { getToken } from './session-token'

export const privatePaths = ['/perfil', '/carteiras', '/pagamento', '/pedidos']

export function isPrivatePath(pathname: string) {
  return privatePaths.some((path) => pathname.startsWith(path))
}

export async function requireAuth({
  context,
  location,
}: {
  context: { queryClient: QueryClient }
  location: { href: string }
}) {
  const hadToken = Boolean(getToken())
  const session = await context.queryClient.fetchQuery({ ...sessionQuery(), staleTime: 0 })
  if (!session) {
    throw redirect({
      to: '/login',
      search: { redirect: location.href, motivo: hadToken ? 'expirada' : undefined },
    })
  }
  return { session }
}

export function safeRedirect(value: unknown) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : undefined
}
