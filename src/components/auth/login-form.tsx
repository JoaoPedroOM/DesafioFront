import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { login } from '@/api/auth'
import { apiError } from '@/lib/api'
import { AuthField } from './auth-field'
import { AuthSubmit, FormAlert } from './auth-layout'
import { useAuthSuccess } from './use-auth-success'

type Errors = Partial<Record<'email' | 'password', string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm({ redirect, onDone }: { redirect?: string; onDone?: () => void }) {
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const onSuccess = useAuthSuccess(redirect, onDone)
  const mutation = useMutation({ mutationFn: login, onSuccess })
  const serverError = apiError(mutation.error)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: Errors = {}
    if (!emailPattern.test(values.email.trim())) next.email = 'Informe um e-mail válido.'
    if (!values.password) next.password = 'Informe sua senha.'
    setErrors(next)
    if (Object.keys(next).length === 0) mutation.mutate(values)
  }

  const fieldError = (name: keyof Errors) => errors[name] ?? serverError?.fields?.[name]

  return (
    <form noValidate onSubmit={submit} className="flex flex-col">
      <div className="flex flex-col gap-3 lg:px-20 lg:pt-6">
        <AuthField
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="contato@email.com"
          value={values.email}
          error={fieldError('email')}
          onChange={(event) => setValues({ ...values, email: event.target.value })}
        />
        <AuthField
          label="Senha"
          type="password"
          autoComplete="current-password"
          value={values.password}
          error={fieldError('password')}
          onChange={(event) => setValues({ ...values, password: event.target.value })}
        />
        <p className="flex justify-end">
          <span aria-disabled="true" className="text-sm leading-4 text-text-accent">
            Esqueceu a senha?
          </span>
        </p>
      </div>
      {mutation.isError && !serverError?.fields && (
        <FormAlert>
          {serverError?.message ?? 'Não foi possível entrar agora. Tente novamente.'}
        </FormAlert>
      )}
      <AuthSubmit pending={mutation.isPending} label="Entrar" pendingLabel="Entrando..." />
    </form>
  )
}
