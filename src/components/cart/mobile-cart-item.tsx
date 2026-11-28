import { removeCartItem, updateCartItem } from '@/api/cart'
import { useCartMutation } from '@/hooks/use-cart'
import { formatEth } from '@/lib/format'
import type { CartItem } from '@/types/api'

type MobileCartItemProps = {
  item: CartItem
  onError: (error: unknown) => void
}

export function MobileCartItem({ item, onError }: MobileCartItemProps) {
  const update = useCartMutation(updateCartItem)
  const remove = useCartMutation(removeCartItem)
  const busy = update.isPending || remove.isPending
  const removes = item.quantity <= 1

  const decrease = () =>
    removes
      ? remove.mutate(item.id, { onError })
      : update.mutate({ id: item.id, quantity: item.quantity - 1 }, { onError })

  return (
    <li
      aria-busy={busy}
      className="relative flex h-25 rounded-[14px] bg-surface-card shadow-[0_6px_20px_#0a060473]"
    >
      <img src={item.image} alt="" className="size-25 shrink-0 rounded-[14px] object-cover" />
      <div className="flex min-w-0 flex-1 flex-col pt-3.25 pr-4 pl-2.25">
        <h2 className="truncate text-[15px] leading-4 font-bold">{item.name}</h2>
        <p className="mt-1.5 pr-22 text-sm leading-4 text-text-secondary">Edição: {item.edition}</p>
        <p className="mt-4.5 text-lg leading-4 font-bold text-text-accent">
          {formatEth(item.lineTotal)}
        </p>
      </div>
      <div
        role="group"
        aria-label={`Quantidade de ${item.name}`}
        className="absolute top-1/2 right-4 flex -translate-y-1/2 items-center"
      >
        <button
          type="button"
          aria-label={removes ? `Remover ${item.name}` : 'Diminuir quantidade'}
          disabled={busy}
          onClick={decrease}
          className="flex size-6 items-center justify-center rounded-full bg-surface-raised disabled:opacity-40"
        >
          <span aria-hidden className="h-0.5 w-2.25 bg-border-soft" />
        </button>
        <output aria-live="polite" className="ml-3.25 min-w-2.5 text-center text-base leading-5.5">
          {item.quantity}
        </output>
        <button
          type="button"
          aria-label="Aumentar quantidade"
          disabled={busy || item.quantity >= item.available}
          onClick={() => update.mutate({ id: item.id, quantity: item.quantity + 1 }, { onError })}
          className="ml-2.5 flex size-6 items-center justify-center text-[21px] leading-4 disabled:opacity-40"
        >
          <span aria-hidden>+</span>
        </button>
      </div>
    </li>
  )
}
