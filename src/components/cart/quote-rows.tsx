import { formatEth } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CartQuote } from '@/types/api'

type QuoteRowsProps = {
  quote: CartQuote
  variant: 'desktop' | 'mobile'
}

export function QuoteRows({ quote, variant }: QuoteRowsProps) {
  const value = variant === 'desktop' ? 'text-lg leading-4' : 'text-base leading-4'

  return (
    <dl className="flex flex-col gap-3 text-[15px] leading-none">
      <div className="flex items-center justify-between">
        <dt>Subtotal</dt>
        <dd className={value}>{formatEth(quote.subtotal)}</dd>
      </div>
      <div className="flex items-center justify-between">
        <dt>Desconto do lançamento</dt>
        <dd>(-) {formatEth(quote.discount)}</dd>
      </div>
      <div className="grid grid-cols-[1fr_auto] items-center gap-y-3">
        <dt>Taxa de rede</dt>
        <dd className={value}>{formatEth(quote.networkFee)}</dd>
        <dd className="col-start-2 justify-self-end text-xs leading-4 text-text-accent">
          Taxa estimada
        </dd>
      </div>
      <div className={cn('flex items-center justify-between', variant === 'desktop' && 'mt-3')}>
        <dt className="text-base leading-4 font-bold">Total</dt>
        <dd className="text-lg leading-4 font-bold text-text-accent">{formatEth(quote.total)}</dd>
      </div>
    </dl>
  )
}
