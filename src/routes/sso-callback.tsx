import { AuthenticateWithRedirectCallback } from '@clerk/react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { SocialAuthLoading } from '@/components/auth/social-auth-loading'
import { clerkEnabled } from '@/lib/clerk'

export const Route = createFileRoute('/sso-callback')({
  beforeLoad: () => {
    if (!clerkEnabled) throw redirect({ to: '/login', replace: true })
  },
  component: SsoCallbackPage,
})

function SsoCallbackPage() {
  return (
    <>
      <SocialAuthLoading />
      <AuthenticateWithRedirectCallback
        signInForceRedirectUrl="/sso-concluido"
        signUpForceRedirectUrl="/sso-concluido"
      />
    </>
  )
}
