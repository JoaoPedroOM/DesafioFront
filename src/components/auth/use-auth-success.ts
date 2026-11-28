import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { sessionKey } from '@/api/auth'
import { clearPrivateQueries } from '@/lib/private-queries'
import type { Session } from '@/types/api'

export function useAuthSuccess(redirect?: string, onDone?: () => void) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return (session: Session) => {
    clearPrivateQueries(queryClient)
    queryClient.setQueryData(sessionKey, session)
    if (onDone) onDone()
    else navigate({ href: redirect ?? '/', replace: true })
  }
}
