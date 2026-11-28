import type { ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Dialog } from 'radix-ui'
import CloseIcon from '@/assets/icons/close.svg?react'
import { Catalog } from '@/components/home/catalog'
import { Hero } from '@/components/home/hero'
import { Container } from '@/components/layout/container'
import type { AuthSearch } from '@/lib/auth-search'
import { cn } from '@/lib/utils'
import { LoginForm } from './login-form'
import { RegisterForm } from './register-form'
import { SocialLogin } from './social-login'

export type AuthMode = 'login' | 'register'

const copy = {
  login: {
    title: 'Entrar',
    mobileTitle: 'Entrar',
    description: 'Entre para gerenciar sua carteira, coleção e perfil de criador.',
  },
  register: {
    title: 'Criar conta',
    mobileTitle: 'Criar perfil de colecionador',
    description: 'Crie seu perfil de colecionador e conecte uma carteira quando quiser.',
  },
}

export function AuthPage({ mode, search }: { mode: AuthMode; search: AuthSearch }) {
  const navigate = useNavigate()
  const close = () => navigate({ href: search.redirect ?? '/', replace: true })

  return (
    <>
      <div aria-hidden inert className="pointer-events-none hidden select-none lg:block">
        <Container className="flex flex-col gap-24 pt-8">
          <Hero />
          <Catalog search={{}} />
        </Container>
      </div>
      <AuthDialog mode={mode} search={search} onClose={close} />
    </>
  )
}

type AuthDialogProps = {
  mode: AuthMode
  search: AuthSearch
  onClose: () => void
  onModeChange?: (mode: AuthMode) => void
  onDone?: () => void
}

export function AuthDialog({ mode, search, onClose, onModeChange, onDone }: AuthDialogProps) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 hidden bg-ink/80 lg:block" />
        <Dialog.Content
          aria-describedby="auth-description"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            if (event.currentTarget instanceof HTMLElement) {
              event.currentTarget.querySelector('input')?.focus()
            }
          }}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ink px-7 pt-20 pb-10 lg:inset-auto lg:top-1/2 lg:left-1/2 lg:max-h-[calc(100vh-2rem)] lg:w-125 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:bg-surface-card lg:px-0 lg:pt-0 lg:pb-0"
        >
          <Dialog.Close
            aria-label="Fechar"
            className="absolute top-4 right-4 text-primary hover:text-primary-light"
          >
            <CloseIcon aria-hidden />
          </Dialog.Close>

          <div className="flex flex-col gap-10 lg:hidden">
            <p
              aria-hidden
              className="text-center text-[32px] leading-none font-bold tracking-widest"
            >
              KURIO
            </p>
            <Dialog.Title className="text-xl leading-4 font-bold">
              {copy[mode].mobileTitle}
            </Dialog.Title>
          </div>

          <div className="hidden flex-col gap-10 px-12 pt-12 lg:flex">
            <nav aria-label="Acesso" className="flex items-center justify-center gap-2">
              <AuthTab
                to="/login"
                active={mode === 'login'}
                search={search}
                onSelect={onModeChange && (() => onModeChange('login'))}
              >
                Entrar
              </AuthTab>
              <span aria-hidden className="h-5 w-px bg-accent" />
              <AuthTab
                to="/cadastro"
                active={mode === 'register'}
                search={search}
                onSelect={onModeChange && (() => onModeChange('register'))}
              >
                Criar conta
              </AuthTab>
            </nav>
          </div>

          <p
            id="auth-description"
            className={cn(
              'mt-10 text-center text-[13px] leading-4 lg:block lg:px-12',
              search.motivo !== 'expirada' && 'hidden',
            )}
          >
            {search.motivo === 'expirada' ? (
              <span role="alert" className="text-text-accent">
                Sua sessão expirou. Entre novamente para continuar de onde parou.
              </span>
            ) : (
              copy[mode].description
            )}
          </p>

          <div className="mt-10 lg:mt-0">
            {mode === 'login' ? (
              <LoginForm redirect={search.redirect} onDone={onDone} />
            ) : (
              <RegisterForm redirect={search.redirect} onDone={onDone} />
            )}
          </div>

          <SocialLogin redirect={search.redirect} />

          <p className="mt-10 text-center text-[15px] leading-none text-text-secondary lg:hidden">
            {mode === 'login' ? 'Novo na Kurio? ' : 'Já tem uma conta? '}
            {onModeChange ? (
              <button
                type="button"
                onClick={() => onModeChange(mode === 'login' ? 'register' : 'login')}
                className="text-text-accent hover:text-primary"
              >
                {mode === 'login' ? 'Crie uma conta' : 'Entre'}
              </button>
            ) : (
              <Link
                to={mode === 'login' ? '/cadastro' : '/login'}
                search={search}
                replace
                className="text-text-accent hover:text-primary"
              >
                {mode === 'login' ? 'Crie uma conta' : 'Entre'}
              </Link>
            )}
          </p>

          <span aria-hidden className="mt-10 hidden h-2.5 shrink-0 bg-primary lg:block" />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type AuthTabProps = {
  to: '/login' | '/cadastro'
  active: boolean
  search: AuthSearch
  onSelect?: () => void
  children: ReactNode
}

function AuthTab({ to, active, search, onSelect, children }: AuthTabProps) {
  const label = (
    <span
      className={cn(
        'text-xl leading-4 font-medium',
        active ? 'text-text-accent' : 'text-foreground hover:text-primary',
      )}
    >
      {children}
    </span>
  )
  if (active) return <span aria-current="page">{label}</span>
  if (onSelect) {
    return (
      <button type="button" onClick={onSelect}>
        {label}
      </button>
    )
  }
  return (
    <Link to={to} search={search} replace>
      {label}
    </Link>
  )
}

export function AuthSubmit({
  pending,
  label,
  mobileLabel,
  pendingLabel,
}: {
  pending: boolean
  label: string
  mobileLabel?: string
  pendingLabel: string
}) {
  return (
    <div className="pt-10 lg:px-20 lg:pt-6">
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="flex h-15 w-full items-center justify-center rounded-[10px] bg-primary text-base leading-4 font-bold text-ink hover:bg-primary-dark disabled:cursor-wait disabled:opacity-70 lg:h-11.25 lg:rounded-[5px]"
      >
        {pending ? (
          pendingLabel
        ) : (
          <>
            <span className="lg:hidden">{mobileLabel ?? label}</span>
            <span className="hidden lg:inline">{label}</span>
          </>
        )}
      </button>
    </div>
  )
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="pt-4 text-center text-[13px] leading-4 text-error lg:px-20">
      {children}
    </p>
  )
}
