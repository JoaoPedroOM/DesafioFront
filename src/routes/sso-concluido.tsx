import { useEffect, useRef } from 'react'
import { useUser } from '@clerk/react'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { socialLogin } from '@/api/auth'
import { SocialAuthLoading } from '@/components/auth/social-auth-loading'
import { useAuthSuccess } from '@/components/auth/use-auth-success'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { clerkEnabled, takeSocialRedirect } from '@/lib/clerk'
import { safeRedirect } from '@/lib/require-auth'

export const Route = createFileRoute('/sso-concluido')({
  beforeLoad: () => {
    if (!clerkEnabled) throw redirect({ to: '/login', replace: true })
  },
  component: SsoDonePage,
})

function SsoDonePage() {
  const { isLoaded, user } = useUser()
  const redirectTo = useRef(safeRedirect(takeSocialRedirect()))
  const onSuccess = useAuthSuccess(redirectTo.current)
  const mutation = useMutation({ mutationFn: socialLogin, onSuccess })
  const started = useRef(false)

  useEffect(() => {
    if (!isLoaded || !user || started.current) return
    const email = user.primaryEmailAddress?.emailAddress
    if (!email) return
    started.current = true
    mutation.mutate({
      name: user.fullName || user.username || email.split('@')[0],
      email,
      avatarUrl: user.hasImage ? user.imageUrl : null,
    })
  }, [isLoaded, user, mutation])

  const missingEmail = isLoaded && user && !user.primaryEmailAddress?.emailAddress

  if (mutation.isError || missingEmail || (isLoaded && !user)) {
    return (
      <Container className="flex flex-col items-start gap-4 py-12">
        <h1 role="alert" className="text-[28px] leading-none font-bold">
          Não foi possível concluir o login social
        </h1>
        <Button asChild>
          <Link to="/login">Voltar ao login</Link>
        </Button>
      </Container>
    )
  }

  return <SocialAuthLoading />
}
