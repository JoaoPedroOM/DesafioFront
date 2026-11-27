import { useState } from 'react'
import { useClerk, useUser } from '@clerk/react'
import { useNavigate } from '@tanstack/react-router'
import FacebookLogo from '@/assets/icons/facebook-logo.svg?react'
import GoogleLogo from '@/assets/icons/google.svg?react'
import { clerkEnabled, saveSocialRedirect } from '@/lib/clerk'

const providers = [
  { strategy: 'oauth_google', label: 'Continuar com Google', Logo: GoogleLogo, active: true },
  {
    strategy: 'oauth_facebook',
    label: 'Continuar com Facebook',
    Logo: FacebookLogo,
    active: false,
  },
] as const

type Strategy = (typeof providers)[number]['strategy']

const redirectTimeout = 15_000

const buttonClass =
  'flex h-10 items-center justify-center gap-3 rounded-[5px] border border-border text-[13px] leading-4 font-medium text-text-secondary hover:border-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-border'

export function SocialLogin({ redirect }: { redirect?: string }) {
  return (
    <div className="mt-10 flex flex-col gap-3 lg:mt-0 lg:pt-6">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px flex-1 bg-border" />
        <span className="text-[13px] leading-4">Ou continue com</span>
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
      {clerkEnabled ? <ClerkButtons redirect={redirect} /> : <DisabledButtons />}
    </div>
  )
}

function DisabledButtons() {
  return (
    <div className="flex flex-col gap-3 lg:px-20">
      {providers.map(({ strategy, label, Logo }) => (
        <button key={strategy} type="button" disabled className={buttonClass}>
          <Logo aria-hidden className="size-5" />
          {label}
          <span className="sr-only"> (indisponível)</span>
        </button>
      ))}
    </div>
  )
}

function ClerkButtons({ redirect }: { redirect?: string }) {
  const clerk = useClerk()
  const { isSignedIn } = useUser()
  const navigate = useNavigate()
  const [pending, setPending] = useState<Strategy | null>(null)
  const [failed, setFailed] = useState(false)

  const fail = () => {
    setPending(null)
    setFailed(true)
  }

  const start = async (strategy: Strategy) => {
    setPending(strategy)
    setFailed(false)
    saveSocialRedirect(redirect)
    if (isSignedIn) {
      navigate({ to: '/sso-concluido', replace: true })
      return
    }
    const timer = setTimeout(fail, redirectTimeout)
    try {
      if (!clerk.client) throw new Error('Clerk indisponível')
      await clerk.client.signIn.authenticateWithRedirect({
        strategy,
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/sso-concluido',
      })
    } catch (error) {
      console.error(error)
      clearTimeout(timer)
      fail()
    }
  }

  return (
    <div className="flex flex-col gap-3 lg:px-20">
      {providers.map(({ strategy, label, Logo, active }) =>
        active ? (
          <button
            key={strategy}
            type="button"
            disabled={pending !== null}
            aria-busy={pending === strategy}
            onClick={() => start(strategy)}
            className={buttonClass}
          >
            <Logo aria-hidden className="size-5" />
            {pending === strategy ? 'Redirecionando...' : label}
          </button>
        ) : (
          <button key={strategy} type="button" aria-disabled="true" className={buttonClass}>
            <Logo aria-hidden className="size-5" />
            {label}
            <span className="sr-only"> (indisponível)</span>
          </button>
        ),
      )}
      {failed && (
        <p role="alert" className="text-center text-[13px] leading-4 text-error">
          Não foi possível iniciar o login social. Tente novamente.
        </p>
      )}
    </div>
  )
}
