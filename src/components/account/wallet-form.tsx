import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveWallet, walletsKey } from '@/api/wallets'
import { apiError } from '@/lib/api'
import { networkLabels, walletKindLabels } from '@/lib/labels'
import { networks, walletKinds, type WalletInput, type WalletSlot } from '@/types/api'
import { EnsField, SelectField, TextField } from './account-fields'
import { validateWallet, type WalletValues } from './wallet-values'

type Errors = Partial<Record<keyof WalletInput, string>>

function validate(values: WalletValues) {
  const errors: Errors = validateWallet(values)
  const alias = values.alias.trim()
  if (alias.length < 2 || alias.length > 30) {
    errors.alias = 'Informe um apelido com 2 a 30 caracteres.'
  }
  return errors
}

type WalletFormProps = {
  slot: WalletSlot
  initial: WalletValues
  title: string
  onValuesChange?: (values: WalletValues) => void
}

export function WalletForm({ slot, initial, title, onValuesChange }: WalletFormProps) {
  const queryClient = useQueryClient()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [saved, setSaved] = useState(false)

  const save = useMutation({
    mutationFn: saveWallet,
    onSuccess: (wallets) => {
      queryClient.setQueryData(walletsKey, wallets)
      setSaved(true)
    },
    onError: (error) => {
      const fields = apiError(error)?.fields
      if (fields) setErrors(fields)
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next = validate(values)
    setErrors(next)
    setSaved(false)
    if (Object.keys(next).length > 0 || !values.network || !values.kind) return
    save.mutate({
      slot,
      input: {
        displayName: values.displayName.trim(),
        alias: values.alias.trim(),
        network: values.network,
        profileName: values.profileName.trim(),
        address: values.address.trim(),
        secondaryAddress: values.secondaryAddress.trim(),
        kind: values.kind,
        referralCode: values.referralCode.trim().toUpperCase(),
        email: values.email.trim(),
        ensName: values.ensName.trim().toLowerCase(),
      },
    })
  }

  const update = <K extends keyof WalletValues>(name: K, value: WalletValues[K]) => {
    setSaved(false)
    setErrors((current) => ({ ...current, [name]: undefined }))
    const next = { ...values, [name]: value }
    setValues(next)
    onValuesChange?.(next)
  }

  const field = (name: Exclude<keyof WalletValues, 'network' | 'kind'>) => ({
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => update(name, event.target.value),
  })

  return (
    <form noValidate onSubmit={submit} aria-label={title} className="flex flex-col gap-8">
      <fieldset disabled={save.isPending} className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <TextField label="Nome de exibição" required {...field('displayName')} />
          <TextField label="Apelido da carteira" required {...field('alias')} />
        </div>
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <SelectField
            label="Rede"
            placeholder="Selecione uma rede"
            options={networks}
            labels={networkLabels}
            value={values.network}
            onChange={(network) => update('network', network)}
            required
            error={errors.network}
          />
          <TextField label="Nome do perfil" required {...field('profileName')} />
        </div>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <TextField
            label="Endereço da carteira"
            required
            placeholder="Endereço 0x da carteira"
            spellCheck={false}
            {...field('address')}
          />
          <TextField
            label="ENS ou carteira secundária (opcional)"
            hideLabel
            placeholder="ENS ou carteira secundária (opcional)"
            spellCheck={false}
            className="lg:pt-9.75"
            {...field('secondaryAddress')}
          />
        </div>
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <SelectField
            label="Tipo de carteira"
            placeholder="Selecione uma carteira"
            options={walletKinds}
            labels={walletKindLabels}
            value={values.kind}
            onChange={(kind) => update('kind', kind)}
            required
            error={errors.kind}
          />
          <TextField label="Código de indicação" required {...field('referralCode')} />
        </div>
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <TextField label="E-mail" type="email" required {...field('email')} />
          <EnsField required {...field('ensName')} />
        </div>
      </fieldset>
      <div className="flex flex-col items-start gap-3">
        <button
          type="submit"
          disabled={save.isPending}
          aria-busy={save.isPending}
          className="h-10 w-32.75 rounded-[3px] bg-primary text-sm leading-4 font-bold text-ink hover:bg-primary-dark disabled:cursor-wait disabled:opacity-70"
        >
          {save.isPending ? 'Salvando...' : 'Salvar carteira'}
        </button>
        <p role="status" className="text-[13px] leading-4">
          {saved && <span className="text-success">Carteira salva.</span>}
          {save.isError && (
            <span className="text-error">
              {apiError(save.error)?.message ??
                'Não foi possível salvar a carteira. Tente novamente.'}
            </span>
          )}
        </p>
      </div>
    </form>
  )
}
