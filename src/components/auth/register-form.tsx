import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { register } from '@/api/auth'
import { apiError } from '@/lib/api'
import { AuthField } from './auth-field'
import { AuthSubmit, FormAlert } from './auth-layout'
import { useAuthSuccess } from './use-auth-success'

type Field = 'name' | 'email' | 'password' | 'confirm'
type Errors = Partial<Record<Field, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterForm({ redirect, onDone }: { redirect?: string; onDone?: () => void }) {
  const [values, setValues] = useState<Record<Field, string>>({
    name: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const onSuccess = useAuthSuccess(redirect, onDone)
  const mutation = useMutation({ mutationFn: register, onSuccess })
  const serverError = apiError(mutation.error)

  const change = (field: Field) => (event: { target: { value: string } }) =>
    setValues({ ...values, [field]: event.target.value })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: Errors = {}
    if (values.name.trim().length < 3)
      next.name = 'Informe um nome de usuário com pelo menos 3 caracteres.'
    if (!emailPattern.test(values.email.trim())) next.email = 'Informe um e-mail válido.'
    if (values.password.length < 8) next.password = 'A senha precisa ter pelo menos 8 caracteres.'
    if (values.confirm !== values.password) next.confirm = 'As senhas não conferem.'
    setErrors(next)
    if (Object.keys(next).length === 0) {
      mutation.mutate({ name: values.name, email: values.email, password: values.password })
    }
  }

  const fieldError = (name: Field) =>
    errors[name] ?? (name === 'confirm' ? undefined : serverError?.fields?.[name])

  return (
    <form noValidate onSubmit={submit} className="flex flex-col">
      <div className="flex flex-col gap-3 lg:px-20 lg:pt-6">
        <AuthField
          label="Nome de usuário"
          autoComplete="username"
          value={values.name}
          error={fieldError('name')}
          onChange={change('name')}
        />
        <AuthField
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="Digite seu e-mail"
          value={values.email}
          error={fieldError('email')}
          onChange={change('email')}
        />
        <AuthField
          label="Senha"
          type="password"
          autoComplete="new-password"
          value={values.password}
          error={fieldError('password')}
          onChange={change('password')}
        />
        <AuthField
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          value={values.confirm}
          error={fieldError('confirm')}
          onChange={change('confirm')}
        />
      </div>
      {mutation.isError && !serverError?.fields && (
        <FormAlert>
          {serverError?.message ?? 'Não foi possível criar sua conta agora. Tente novamente.'}
        </FormAlert>
      )}
      <AuthSubmit
        pending={mutation.isPending}
        label="Criar conta"
        mobileLabel="Criar perfil"
        pendingLabel="Criando conta..."
      />
    </form>
  )
}
