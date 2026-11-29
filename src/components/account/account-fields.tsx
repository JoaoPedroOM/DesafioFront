import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Select } from 'radix-ui'
import ChevronDownIcon from '@/assets/icons/chevron-down.svg?react'
import EyeHideIcon from '@/assets/icons/eye-hide.svg?react'
import { cn } from '@/lib/utils'

const boxClass =
  'h-10 rounded-[3px] border border-border bg-transparent text-sm leading-4 outline-none focus-within:border-primary focus:border-primary aria-invalid:border-error'

type ControlProps = {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
  'aria-required': true | undefined
}

type FieldProps = {
  label: string
  hideLabel?: boolean
  required?: boolean
  error?: string
  className?: string
  children: (control: ControlProps) => ReactNode
}

export function Field({ label, hideLabel, required, error, className, children }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={cn('flex w-full flex-col gap-2.5 lg:w-104.25', className)}>
      <label
        htmlFor={id}
        className={cn(
          'flex h-7.25 items-center text-[15px] leading-[15px]',
          hideLabel && 'sr-only',
        )}
      >
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-[22px] leading-7.25 text-text-coral">
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
        'aria-required': required ? true : undefined,
      })}
      {error && (
        <p id={errorId} className="-mt-1 text-xs leading-4 text-error">
          {error}
        </p>
      )}
    </div>
  )
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'> & {
  label: string
  hideLabel?: boolean
  required?: boolean
  error?: string
  className?: string
}

export function TextField({
  label,
  hideLabel,
  required,
  error,
  className,
  ...props
}: TextFieldProps) {
  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      required={required}
      error={error}
      className={className}
    >
      {(control) => (
        <input
          {...control}
          {...props}
          className={cn(boxClass, 'w-full px-3 placeholder:text-secondary')}
        />
      )}
    </Field>
  )
}

export function PasswordField({ label, error, ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <Field label={label} error={error}>
      {(control) => (
        <div
          aria-invalid={control['aria-invalid']}
          className={cn(boxClass, 'flex items-center gap-2.5 px-3')}
        >
          <input
            {...control}
            {...props}
            type={visible ? 'text' : 'password'}
            className="h-full min-w-0 flex-1 bg-transparent outline-none"
          />
          <button
            type="button"
            aria-label={
              visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`
            }
            aria-pressed={visible}
            onClick={() => setVisible((value) => !value)}
            className={cn(
              'shrink-0 hover:text-primary',
              visible ? 'text-primary' : 'text-secondary',
            )}
          >
            <EyeHideIcon aria-hidden />
          </button>
        </div>
      )}
    </Field>
  )
}

type SelectFieldProps<T extends string> = {
  label: string
  placeholder: string
  options: readonly T[]
  labels: Record<T, string>
  value: T | ''
  onChange: (value: T) => void
  required?: boolean
  error?: string
  className?: string
}

export function SelectField<T extends string>({
  label,
  placeholder,
  options,
  labels,
  value,
  onChange,
  required,
  error,
  className,
}: SelectFieldProps<T>) {
  return (
    <Field label={label} required={required} error={error} className={className}>
      {(control) => (
        <Select.Root
          value={value}
          onValueChange={(next) => {
            const option = options.find((item) => item === next)
            if (option) onChange(option)
          }}
        >
          <Select.Trigger
            {...control}
            className={cn(
              boxClass,
              'flex w-full items-center justify-between gap-2 px-3 text-left data-placeholder:text-secondary',
            )}
          >
            <Select.Value placeholder={placeholder} />
            <Select.Icon className="text-secondary">
              <ChevronDownIcon aria-hidden />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content
              position="popper"
              sideOffset={4}
              className="z-50 w-(--radix-select-trigger-width) rounded-[3px] border border-border bg-surface-card p-1 text-foreground shadow-[0_0_20px_#0a060473]"
            >
              <Select.Viewport>
                {options.map((option) => (
                  <Select.Item
                    key={option}
                    value={option}
                    className="cursor-pointer rounded-sm px-3 py-2 text-sm outline-none data-highlighted:bg-surface-raised data-[state=checked]:text-text-accent"
                  >
                    <Select.ItemText>{labels[option]}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      )}
    </Field>
  )
}

type EnsFieldProps = Omit<TextFieldProps, 'label' | 'hideLabel'>

export function EnsField({ required, error, className, ...props }: EnsFieldProps) {
  return (
    <Field label="Nome ENS" required={required} error={error} className={className}>
      {(control) => (
        <div className="flex gap-2">
          <span
            aria-hidden
            className="flex h-10 w-19.5 shrink-0 items-center justify-between rounded-[3px] border border-border px-2.5 text-[15px] leading-[15px]"
          >
            .eth
            <ChevronDownIcon className="text-secondary" />
          </span>
          <input
            {...control}
            {...props}
            aria-describedby={cn(control['aria-describedby'], `${control.id}-suffix`)}
            className={cn(boxClass, 'w-full min-w-0 px-3')}
          />
          <span id={`${control.id}-suffix`} className="sr-only">
            Terminado em .eth
          </span>
        </div>
      )}
    </Field>
  )
}
