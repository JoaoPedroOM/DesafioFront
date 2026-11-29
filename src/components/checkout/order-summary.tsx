import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { formatEth } from '@/lib/format'
import type { Cart } from '@/types/api'

type OrderSummaryProps = {
  cart: Cart
  children: ReactNode
}

export function OrderSummary({ cart, children }: OrderSummaryProps) {
  return (
    <aside aria-labelledby="summary-title" className="flex w-101.25 shrink-0 flex-col gap-3">
      <h2 id="summary-title" className="text-[17px] leading-4 font-bold">
        Seus NFTs
      </h2>
      <div className="flex flex-col gap-3">
        <div className="flex justify-between text-base leading-4 font-bold">
          <span>NFTs</span>
          <span>Subtotal</span>
        </div>
        <hr className="border-t-[0.3px] border-primary" />
      </div>
      <ul aria-label="NFTs do pedido" className="flex flex-col gap-3">
        {cart.items.map((item) => (
          <li key={item.id} className="flex h-17.5 items-center gap-2.5 bg-surface-card pr-4 pl-1">
            <img src={item.image} alt="" className="size-15.5 shrink-0 rounded-lg object-cover" />
            <div className="flex w-38.5 min-w-0 flex-col gap-1.5">
              <p className="truncate text-base leading-4 font-bold">{item.name}</p>
              <p className="text-sm leading-4 text-secondary">ID do token: {item.tokenId}</p>
            </div>
            <div className="ml-auto flex items-center gap-5">
              <span className="text-sm leading-4 text-text-secondary">(x {item.quantity})</span>
              <span className="text-lg leading-4 font-bold text-text-accent">
                {formatEth(item.lineTotal)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-col gap-3">
        <p className="text-center text-sm leading-4">
          Tem um código promocional?{' '}
          <Link to="/carrinho" className="text-text-accent hover:text-primary">
            Aplique aqui
          </Link>
        </p>
        <dl className="flex flex-col gap-3 text-[15px] leading-none">
          <div className="flex items-center justify-between">
            <dt>Subtotal</dt>
            <dd className="text-lg leading-4">{formatEth(cart.quote.subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>Desconto do lançamento</dt>
            <dd>(-) {formatEth(cart.quote.discount)}</dd>
          </div>
          <div className="grid grid-cols-[1fr_auto] items-center gap-y-3">
            <dt>Taxa de rede</dt>
            <dd className="text-lg leading-4">{formatEth(cart.quote.networkFee)}</dd>
            <dd className="col-span-2 text-center text-xs leading-4 text-text-accent">
              Taxa estimada
            </dd>
          </div>
          <div className="mx-auto mt-3 flex w-80.25 items-center justify-between">
            <dt className="text-base leading-4 font-bold">Total</dt>
            <dd className="text-lg leading-4 font-bold text-text-accent">
              {formatEth(cart.quote.total)}
            </dd>
          </div>
        </dl>
      </div>
      <div className="mt-3 flex flex-col gap-5">
        <h2 className="text-center text-[17px] leading-4 font-bold">Carteira e rede</h2>
        {children}
      </div>
    </aside>
  )
}
