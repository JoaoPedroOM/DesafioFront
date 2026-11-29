import { useId } from 'react'
import { Link } from '@tanstack/react-router'
import { EnsField, Field, SelectField, TextField } from '@/components/account/account-fields'
import { networkLabels, walletKindLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import { networks, walletKinds } from '@/types/api'
import { maxNoteLength, type CheckoutErrors, type CheckoutValues } from './checkout-values'

type BuyerFormProps = {
  values: CheckoutValues
  errors: CheckoutErrors
  hasWallet: boolean
  useSecondary: boolean
  canUseSecondary: boolean
  onChange: <K extends keyof CheckoutValues>(name: K, value: CheckoutValues[K]) => void
  onToggleSecondary: (checked: boolean) => void
}

const wide = 'lg:w-full'

export function BuyerForm({
  values,
  errors,
  hasWallet,
  useSecondary,
  canUseSecondary,
  onChange,
  onToggleSecondary,
}: BuyerFormProps) {
  const secondaryId = useId()

  const field = (name: Exclude<keyof CheckoutValues, 'network' | 'kind' | 'note'>) => ({
    value: values[name],
    error: errors[name],
    className: wide,
    onChange: (event: { target: { value: string } }) => onChange(name, event.target.value),
  })

  return (
    <section aria-labelledby="buyer-title" className="flex min-w-0 flex-1 flex-col gap-3">
      <h2 id="buyer-title" className="text-base leading-4 font-bold">
        Perfil do colecionador
      </h2>
      {!hasWallet && (
        <p className="text-sm leading-5 text-text-secondary">
          Você ainda não tem carteiras cadastradas. Preencha os dados abaixo ou{' '}
          <Link to="/carteiras" className="text-text-accent hover:text-primary">
            cadastre uma carteira
          </Link>
          .
        </p>
      )}
      <div className="grid grid-cols-2 gap-x-6">
        <div className="flex min-w-0 flex-col gap-3">
          <TextField label="Nome de exibição" required {...field('displayName')} />
          <SelectField
            label="Rede"
            placeholder="Selecione uma rede"
            options={networks}
            labels={networkLabels}
            value={values.network}
            onChange={(network) => onChange('network', network)}
            required
            error={errors.network}
            className={wide}
          />
          <TextField
            label="Endereço da carteira"
            required
            placeholder="Endereço 0x da carteira"
            spellCheck={false}
            {...field('address')}
          />
          <SelectField
            label="Tipo de carteira"
            placeholder="Selecione uma carteira"
            options={walletKinds}
            labels={walletKindLabels}
            value={values.kind}
            onChange={(kind) => onChange('kind', kind)}
            required
            error={errors.kind}
            className={wide}
          />
          <TextField label="E-mail" type="email" required {...field('email')} />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <TextField label="Nome de usuário" required {...field('username')} />
          <TextField label="Nome do perfil" required {...field('profileName')} />
          <TextField
            label="ENS ou carteira secundária (opcional)"
            hideLabel
            placeholder="ENS ou carteira secundária (opcional)"
            spellCheck={false}
            {...field('secondaryAddress')}
            className="pt-9.75 lg:w-full"
          />
          <TextField label="Código de indicação" required {...field('referralCode')} />
          <EnsField required {...field('ensName')} />
        </div>
      </div>
      <label
        htmlFor={secondaryId}
        className={cn(
          'mt-3 flex items-center gap-2 text-sm leading-4',
          !canUseSecondary && 'opacity-50',
        )}
      >
        <input
          id={secondaryId}
          type="checkbox"
          checked={useSecondary}
          disabled={!canUseSecondary}
          onChange={(event) => onToggleSecondary(event.target.checked)}
          className="size-4 shrink-0 appearance-none rounded-full border-[1.5px] border-primary bg-clip-content p-0.5 checked:bg-primary disabled:cursor-not-allowed"
        />
        Usar outra carteira?
      </label>
      <Field
        label="Observação do colecionador (opcional)"
        error={errors.note}
        className="lg:w-[calc(50%-0.75rem)]"
      >
        {(control) => (
          <textarea
            {...control}
            value={values.note}
            maxLength={maxNoteLength}
            onChange={(event) => onChange('note', event.target.value)}
            className="h-39 w-full resize-none rounded-[3px] border border-border bg-transparent p-3 text-sm leading-5 outline-none focus:border-primary aria-invalid:border-error"
          />
        )}
      </Field>
    </section>
  )
}
