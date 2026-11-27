import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { logout, sessionKey } from '@/api/auth'
import { clearPrivateQueries } from '@/lib/private-queries'
import { isPrivatePath } from '@/lib/require-auth'
import { useSocialSignOut } from './use-social-sign-out'

export function useLogout() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const socialSignOut = useSocialSignOut()

  return useMutation({
    mutationFn: async () => {
      try {
        await logout()
      } finally {
        clearPrivateQueries(queryClient)
        queryClient.setQueryData(sessionKey, null)
        await socialSignOut()
      }
    },
    onSettled: () => {
      if (isPrivatePath(router.state.location.pathname)) {
        router.navigate({ to: '/', replace: true })
      }
    },
  })
}
