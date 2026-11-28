import MinusIcon from '@/assets/icons/minus.svg?react'
import PlusIcon from '@/assets/icons/plus.svg?react'
import { cn } from '@/lib/utils'

type QuantityStepperProps = {
  value: number
  max: number
  onChange: (value: number) => void
  size: 'desktop' | 'mobile' | 'cart'
  label?: string
  disabled?: boolean
}

export function QuantityStepper({
  value,
  max,
  onChange,
  size,
  label = 'Quantidade',
  disabled = false,
}: QuantityStepperProps) {
  const desktop = size === 'desktop'
  const button = cn(
    'flex items-center justify-center rounded-full border border-ink bg-primary text-black disabled:cursor-not-allowed disabled:opacity-40',
    desktop
      ? 'h-12.5 w-8.25 shadow-[0_6.6px_19.8px_-3.3px_#140d0a26]'
      : 'h-7.5 w-5 shadow-[0_4px_12px_-2px_#140d0a26]',
  )
  const icon = desktop ? 'size-6.5' : 'size-4'

  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <button
        type="button"
        aria-label="Diminuir quantidade"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <MinusIcon aria-hidden className={icon} />
      </button>
      <output
        aria-live="polite"
        className={cn(
          'min-w-3 text-center',
          desktop && 'text-xl leading-7',
          size === 'mobile' && 'text-lg leading-6.25 font-medium',
          size === 'cart' && 'text-[17px] leading-6',
        )}
      >
        {value}
      </output>
      <button
        type="button"
        aria-label="Aumentar quantidade"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <PlusIcon aria-hidden className={icon} />
      </button>
    </div>
  )
}
