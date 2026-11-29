import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { sessionKey } from '@/api/auth'
import { closeAuthDialog } from '@/lib/auth-dialog'
import { clearPrivateQueries } from '@/lib/private-queries'
import type { Session } from '@/types/api'

export function useAuthSuccess(redirect?: string, onDone?: () => void) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return (session: Session) => {
    clearPrivateQueries(queryClient)
    queryClient.setQueryData(sessionKey, session)
    closeAuthDialog()
    if (onDone) onDone()
    else navigate({ href: redirect ?? '/', replace: true })
  }
}
