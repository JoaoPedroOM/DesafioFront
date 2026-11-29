import { useQueryClient } from '@tanstack/react-query'
import { useBlocker, useLocation, useNavigate } from '@tanstack/react-router'
import { sessionQuery } from '@/api/auth'
import {
  closeAuthDialog,
  openAuthDialog,
  setAuthDialogMode,
  useAuthDialogRequest,
} from '@/lib/auth-dialog'
import { isPrivatePath } from '@/lib/require-auth'
import { getToken } from '@/lib/session-token'
import { AuthDialog } from './auth-layout'

export function GlobalAuthDialog() {
  const request = useAuthDialogRequest()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { pathname, href } = useLocation({
    select: (location) => ({ pathname: location.pathname, href: location.href }),
  })

  useBlocker({
    enableBeforeUnload: false,
    shouldBlockFn: async ({ next }) => {
      if (!isPrivatePath(next.pathname)) return false
      const hadToken = Boolean(getToken())
      const session = await queryClient
        .fetchQuery({ ...sessionQuery(), staleTime: 0 })
        .catch(() => undefined)
      if (session !== null) return false
      openAuthDialog({ redirect: next.pathname, motivo: hadToken ? 'expirada' : undefined })
      return true
    },
  })

  if (!request) return null

  const close = () => {
    closeAuthDialog()
    if (isPrivatePath(pathname)) navigate({ to: '/', replace: true })
  }

  const done = () => {
    closeAuthDialog()
    if (request.redirect) navigate({ href: request.redirect, replace: request.redirect === href })
  }

  return (
    <AuthDialog
      mode={request.mode}
      search={{ redirect: request.redirect ?? href, motivo: request.motivo }}
      onClose={close}
      onModeChange={setAuthDialogMode}
      onDone={done}
    />
  )
}
