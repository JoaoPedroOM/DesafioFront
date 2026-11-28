import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { sessionKey, sessionQuery } from '@/api/auth'
import { sessionExpiredEvent } from '@/lib/api'
import { openAuthDialog } from '@/lib/auth-dialog'
import { clearPrivateQueries } from '@/lib/private-queries'
import { isPrivatePath } from '@/lib/require-auth'
import { clearToken } from '@/lib/session-token'

export function useSessionWatcher() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data: session } = useQuery(sessionQuery())

  useEffect(() => {
    const expire = () => {
      clearPrivateQueries(queryClient)
      queryClient.setQueryData(sessionKey, null)
      const { pathname, href } = router.state.location
      if (isPrivatePath(pathname)) {
        openAuthDialog({ redirect: href, motivo: 'expirada' })
      }
    }
    window.addEventListener(sessionExpiredEvent, expire)
    return () => window.removeEventListener(sessionExpiredEvent, expire)
  }, [queryClient, router])

  useEffect(() => {
    if (!session) return
    const remaining = Date.parse(session.expiresAt) - Date.now()
    const timer = setTimeout(
      () => {
        clearToken()
        window.dispatchEvent(new Event(sessionExpiredEvent))
      },
      Math.max(remaining, 0),
    )
    return () => clearTimeout(timer)
  }, [session])
}
