import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { sessionKey } from '@/api/auth'
import { changePassword, profileKey, profileQuery, updateProfile } from '@/api/profile'
import { Skeleton } from '@/components/ui/skeleton'
import { apiError } from '@/lib/api'
import type { Profile, ProfileInput, Session } from '@/types/api'
import { AccountLayout } from './account-layout'
import { EnsField, PasswordField, TextField } from './account-fields'
import { AvatarField } from './avatar-field'

type Passwords = { currentPassword: string; newPassword: string; confirmPassword: string }

type Errors = Partial<Record<keyof ProfileInput | keyof Passwords, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const usernamePattern = /^[a-z0-9_]{3,20}$/
const ensPattern = /^[a-z0-9-]{3,}$/
const emptyPasswords: Passwords = { currentPassword: '', newPassword: '', confirmPassword: '' }

function validate(values: ProfileInput, passwords: Passwords) {
  const errors: Errors = {}
  if (values.name.trim().length < 3) errors.name = 'Informe um nome com pelo menos 3 caracteres.'
  if (!usernamePattern.test(values.username.trim())) {
    errors.username = 'Use de 3 a 20 caracteres: letras minúsculas, números ou _.'
  }
  if (!emailPattern.test(values.email.trim())) errors.email = 'Informe um e-mail válido.'
  if (!ensPattern.test(values.ensName.trim())) {
    errors.ensName = 'Use pelo menos 3 caracteres: letras minúsculas, números ou hífen.'
  }
  const alias = values.walletAlias.trim()
  if (alias.length < 2 || alias.length > 30) {
    errors.walletAlias = 'Informe um apelido com 2 a 30 caracteres.'
  }
  if (Object.values(passwords).some(Boolean)) {
    if (!passwords.currentPassword) errors.currentPassword = 'Informe sua senha atual.'
    if (passwords.newPassword.length < 8) {
      errors.newPassword = 'A senha precisa ter pelo menos 8 caracteres.'
    }
    if (passwords.confirmPassword !== passwords.newPassword) {
      errors.confirmPassword = 'As senhas não conferem.'
    }
  }
  return errors
}

export function ProfilePage() {
  const profile = useQuery(profileQuery())

  return (
    <AccountLayout>
      {profile.data ? (
        <ProfileForm profile={profile.data} />
      ) : profile.isError ? (
        <div role="alert" className="flex flex-col items-start gap-4">
          <p className="text-sm leading-5 text-text-secondary">
            Não foi possível carregar seu perfil.
          </p>
          <button
            type="button"
            onClick={() => profile.refetch()}
            className="h-10 rounded-[3px] bg-primary px-6 text-sm font-bold text-ink hover:bg-primary-dark"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <div aria-busy className="flex flex-col gap-8">
          <span className="sr-only">Carregando perfil...</span>
          <Skeleton className="h-4 w-53" />
          <div className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-19.75" />
            ))}
          </div>
        </div>
      )}
    </AccountLayout>
  )
}

function ProfileForm({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient()
  const [values, setValues] = useState<ProfileInput>({
    name: profile.name,
    username: profile.username,
    email: profile.email,
    ensName: profile.ensName,
    walletAlias: profile.walletAlias,
    avatarUrl: profile.avatarUrl,
  })
  const [passwords, setPasswords] = useState(emptyPasswords)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'saved' | 'failed' | null>(null)

  const save = useMutation({
    mutationFn: async () => {
      const saved = await updateProfile({
        ...values,
        name: values.name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        ensName: values.ensName.trim(),
        walletAlias: values.walletAlias.trim(),
      })
      queryClient.setQueryData(profileKey, saved)
      queryClient.setQueryData<Session | null>(sessionKey, (session) =>
        session
          ? {
              ...session,
              user: {
                ...session.user,
                name: saved.name,
                email: saved.email,
                avatarUrl: saved.avatarUrl,
              },
            }
          : session,
      )
      if (passwords.newPassword) {
        await changePassword({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        })
      }
    },
    onSuccess: () => {
      setPasswords(emptyPasswords)
      setStatus('saved')
    },
    onError: (error) => {
      const fields = apiError(error)?.fields
      if (fields) setErrors(fields)
      setStatus('failed')
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next = validate(values, passwords)
    setErrors(next)
    setStatus(null)
    if (Object.keys(next).length === 0) save.mutate()
  }

  const edited = (name: keyof Errors) => {
    setStatus(null)
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const field = (name: keyof ProfileInput & keyof Errors) => ({
    value: values[name] ?? '',
    error: errors[name],
    onChange: (event: { target: { value: string } }) => {
      edited(name)
      setValues((current) => ({ ...current, [name]: event.target.value }))
    },
  })

  const passwordField = (name: keyof Passwords) => ({
    value: passwords[name],
    error: errors[name],
    autoComplete: name === 'currentPassword' ? 'current-password' : 'new-password',
    onChange: (event: { target: { value: string } }) => {
      edited(name)
      setPasswords((current) => ({ ...current, [name]: event.target.value }))
    },
  })

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-8">
      <h1 className="text-base leading-4 font-bold">Perfil do colecionador</h1>
      <fieldset disabled={save.isPending} className="flex min-w-0 flex-col gap-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
            <TextField label="Nome de exibição" required autoComplete="name" {...field('name')} />
            <TextField
              label="Nome de usuário"
              required
              autoComplete="username"
              {...field('username')}
            />
          </div>
          <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
            <TextField
              label="E-mail"
              type="email"
              required
              autoComplete="email"
              {...field('email')}
            />
            <EnsField required {...field('ensName')} />
          </div>
          <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
            <TextField label="Apelido da carteira" required {...field('walletAlias')} />
            <AvatarField
              value={values.avatarUrl}
              error={errors.avatarUrl}
              onChange={(avatarUrl) => {
                edited('avatarUrl')
                setValues((current) => ({ ...current, avatarUrl }))
              }}
            />
          </div>
        </div>
        <fieldset className="flex flex-col gap-6">
          <legend className="mb-6 text-base leading-4 font-medium">Alterar senha</legend>
          <PasswordField label="Senha atual" {...passwordField('currentPassword')} />
          <PasswordField label="Nova senha" {...passwordField('newPassword')} />
          <PasswordField label="Confirmar nova senha" {...passwordField('confirmPassword')} />
        </fieldset>
      </fieldset>
      <div className="flex flex-col items-start gap-3">
        <button
          type="submit"
          disabled={save.isPending}
          aria-busy={save.isPending}
          className="h-10 w-32.75 rounded-[3px] bg-primary text-sm leading-4 font-bold text-ink hover:bg-primary-dark disabled:cursor-wait disabled:opacity-70"
        >
          {save.isPending ? 'Salvando...' : 'Salvar'}
        </button>
        <p role="status" className="text-[13px] leading-4">
          {status === 'saved' && <span className="text-success">Alterações salvas.</span>}
          {status === 'failed' && (
            <span className="text-error">
              {apiError(save.error)?.message ?? 'Não foi possível salvar. Tente novamente.'}
            </span>
          )}
        </p>
      </div>
    </form>
  )
}
