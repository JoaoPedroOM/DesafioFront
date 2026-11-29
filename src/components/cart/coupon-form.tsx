import { useId, useState, type FormEvent } from 'react'
import { applyCoupon, removeCoupon } from '@/api/cart'
import { useCartMutation } from '@/hooks/use-cart'
import { apiError } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { AppliedCoupon } from '@/types/api'

type CouponFormProps = {
  coupon: AppliedCoupon | null
  variant: 'desktop' | 'mobile'
}

export function CouponForm({ coupon, variant }: CouponFormProps) {
  const id = useId()
  const [code, setCode] = useState('')
  const apply = useCartMutation(applyCoupon)
  const remove = useCartMutation(removeCoupon)
  const desktop = variant === 'desktop'
  const busy = apply.isPending || remove.isPending
  const error = apply.isError
    ? (apiError(apply.error)?.fields?.code ?? 'Não foi possível aplicar o cupom. Tente novamente.')
    : remove.isError
      ? 'Não foi possível remover o cupom. Tente novamente.'
      : null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    remove.reset()
    if (coupon) {
      apply.reset()
      remove.mutate(undefined)
      return
    }
    apply.mutate(code, { onSuccess: () => setCode('') })
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor={id} className={cn('text-sm leading-4 font-bold', !desktop && 'sr-only')}>
        Código promocional
      </label>
      <div
        className={cn(
          'flex overflow-hidden focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary/50',
          desktop
            ? 'h-10 rounded-[3px] border border-primary'
            : 'h-12.5 rounded-full border border-border bg-surface-card shadow-[0_6px_20px_#0a060473]',
        )}
      >
        <input
          id={id}
          value={coupon ? coupon.code : code}
          readOnly={Boolean(coupon)}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Digite o código promocional..."
          aria-invalid={Boolean(apply.error)}
          aria-describedby={`${id}-feedback`}
          className={cn(
            'min-w-0 flex-1 bg-transparent placeholder:text-secondary focus:outline-none',
            desktop ? 'pl-2 text-xs leading-4' : 'pl-4 text-[13px] leading-5.5',
          )}
        />
        <button
          type="submit"
          disabled={busy}
          className={cn(
            'shrink-0 text-[15px] leading-4 font-bold disabled:cursor-wait disabled:opacity-70',
            desktop
              ? 'w-25.5 bg-primary text-ink hover:bg-primary-dark'
              : 'w-24.25 rounded-full bg-linear-to-r from-primary/54 to-primary text-foreground',
          )}
        >
          {coupon ? 'Remover' : 'Aplicar'}
        </button>
      </div>
      <p id={`${id}-feedback`} role={error ? 'alert' : 'status'} className="text-[13px] leading-4">
        {error ? (
          <span className="text-error">{error}</span>
        ) : coupon ? (
          <span className="text-success">
            Cupom {coupon.code} aplicado: {coupon.percent}% de desconto.
          </span>
        ) : null}
      </p>
    </form>
  )
}
