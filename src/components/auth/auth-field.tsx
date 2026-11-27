import { useId, useState, type InputHTMLAttributes } from 'react'
import EyeHideIcon from '@/assets/icons/eye-hide.svg?react'
import { cn } from '@/lib/utils'

type AuthFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
  label: string
  error?: string
}

export function AuthField({ label, error, type = 'text', ...props }: AuthFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          'flex h-12.5 items-center gap-2.5 rounded-[10px] border px-4 focus-within:border-primary lg:h-10 lg:rounded-[5px]',
          error ? 'border-error' : 'border-border',
        )}
      >
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          placeholder={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent text-sm leading-4 outline-none placeholder:text-secondary"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={visible}
            onClick={() => setVisible((value) => !value)}
            className={cn(
              'shrink-0 hover:text-primary',
              visible ? 'text-primary' : 'text-secondary',
            )}
          >
            <EyeHideIcon aria-hidden />
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-xs leading-4 text-error">
          {error}
        </p>
      )}
    </div>
  )
}
