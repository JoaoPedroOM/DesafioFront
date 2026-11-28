import { Link } from '@tanstack/react-router'
import DeleteIcon from '@/assets/icons/delete.svg?react'
import { removeCartItem, updateCartItem } from '@/api/cart'
import { QuantityStepper } from '@/components/nft/quantity-stepper'
import { useCartMutation } from '@/hooks/use-cart'
import { formatEth } from '@/lib/format'
import type { CartItem } from '@/types/api'

type CartRowProps = {
  item: CartItem
  onError: (error: unknown) => void
}

export function CartRow({ item, onError }: CartRowProps) {
  const update = useCartMutation(updateCartItem)
  const remove = useCartMutation(removeCartItem)
  const busy = update.isPending || remove.isPending

  return (
    <li aria-busy={busy} className="flex h-17.5 items-center justify-between bg-surface-card pr-6">
      <div className="flex h-full w-62.5 items-center gap-4">
        <img src={item.image} alt="" className="size-17.5 shrink-0 rounded-md object-cover" />
        <div className="flex min-w-0 flex-col gap-2">
          <Link
            to="/mercado/$nftId"
            params={{ nftId: item.nftId }}
            className="truncate text-base leading-4 font-bold hover:text-primary"
          >
            {item.name}
          </Link>
          <p className="text-sm leading-4 text-secondary">ID do token: {item.tokenId}</p>
        </div>
      </div>
      <p className="w-19.25 text-base leading-4 font-bold text-text-secondary">
        {formatEth(item.unitPrice)}
      </p>
      <div className="w-18.75">
        <QuantityStepper
          size="cart"
          label={`Quantidade de ${item.name}`}
          value={item.quantity}
          max={item.available}
          disabled={busy}
          onChange={(quantity) => update.mutate({ id: item.id, quantity }, { onError })}
        />
      </div>
      <p className="w-21.75 text-base leading-4 font-bold text-text-accent">
        {formatEth(item.lineTotal)}
      </p>
      <button
        type="button"
        aria-label={`Remover ${item.name}`}
        disabled={busy}
        onClick={() => remove.mutate(item.id, { onError })}
        className="flex w-6 text-secondary hover:text-primary disabled:opacity-40"
      >
        <DeleteIcon aria-hidden className="size-6" />
      </button>
    </li>
  )
}
