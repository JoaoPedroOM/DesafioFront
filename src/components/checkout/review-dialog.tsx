import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Dialog } from 'radix-ui'
import CloseIcon from '@/assets/icons/close.svg?react'
import { cartKey } from '@/api/cart'
import { orderQuery } from '@/api/orders'
import { usePlaceOrder } from '@/hooks/use-place-order'
import { apiError, isTimeout } from '@/lib/api'
import { formatEth } from '@/lib/format'
import { networkLabels, walletProviderLabels } from '@/lib/labels'
import type { Cart, CheckoutBuyer, WalletProvider } from '@/types/api'
import { shortAddress } from './checkout-values'

type ReviewDialogProps = {
  userId: string
  cart: Cart
  buyer: CheckoutBuyer
  provider: WalletProvider
  onClose: () => void
}

export function ReviewDialog({ userId, cart, buyer, provider, onClose }: ReviewDialogProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const place = usePlaceOrder(userId)
  const [orderId, setOrderId] = useState<string | null>(null)
  const order = useQuery({ ...orderQuery(orderId ?? ''), enabled: Boolean(orderId) })
  const status = order.data?.status
  const busy = place.isPending || status === 'pendente'
  const [reviewedTotal, setReviewedTotal] = useState(cart.quote.total)
  const outdated = !orderId && !place.isPending && cart.quote.total !== reviewedTotal
  const unavailable = cart.items.some((item) => item.quantity > item.available)
  const blocked = outdated || unavailable

  const { finish } = place

  useEffect(() => {
    if (status === 'confirmado' || status === 'recusado') finish()
  }, [status, finish])

  useEffect(() => {
    if (status !== 'confirmado' || !orderId) return
    void queryClient.invalidateQueries({ queryKey: cartKey })
    void navigate({ to: '/pedidos/$orderId', params: { orderId } })
  }, [status, orderId, queryClient, navigate])

  const pay = () =>
    place.mutate(
      { buyer, provider, quoteTotal: cart.quote.total },
      { onSuccess: (created) => setOrderId(created.id) },
    )

  const retry = () => {
    place.restart()
    setOrderId(null)
  }

  const acceptTotal = () => {
    place.reset()
    setReviewedTotal(cart.quote.total)
  }

  const quoteChanged = apiError(place.error)?.code === 'QUOTE_CHANGED'

  const failure =
    blocked && quoteChanged
      ? null
      : status === 'recusado'
        ? (order.data?.failureReason ?? 'O pagamento foi recusado.')
        : place.isError
          ? isTimeout(place.error)
            ? 'A confirmação demorou demais. Tente novamente: o mesmo pedido será recuperado.'
            : (apiError(place.error)?.message ??
              'Não foi possível enviar o pedido. Tente novamente.')
          : order.isError
            ? 'Não foi possível consultar o pedido. Tente novamente.'
            : null

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !busy && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/80" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-120 -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto rounded-lg bg-surface-card p-6 text-foreground">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-xl leading-6 font-bold">Revisar pedido</Dialog.Title>
            <Dialog.Close
              aria-label="Fechar"
              disabled={busy}
              className="text-primary hover:text-primary-light disabled:opacity-40"
            >
              <CloseIcon aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Confira os dados antes de pagar.
          </Dialog.Description>

          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm leading-5">
            <dt className="text-text-secondary">Carteira</dt>
            <dd className="text-right">
              {walletProviderLabels[provider]} · {shortAddress(buyer.address)}
            </dd>
            <dt className="text-text-secondary">Rede</dt>
            <dd className="text-right">{networkLabels[buyer.network]}</dd>
            <dt className="text-text-secondary">Colecionador</dt>
            <dd className="text-right">
              {buyer.displayName} (@{buyer.username})
            </dd>
            <dt className="text-text-secondary">E-mail</dt>
            <dd className="text-right break-all">{buyer.email}</dd>
          </dl>

          <ul aria-label="NFTs do pedido" className="flex flex-col gap-2 text-sm leading-5">
            {cart.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span className="min-w-0 truncate">
                  {item.name} (x {item.quantity})
                </span>
                <span className="shrink-0 font-bold text-text-accent">
                  {formatEth(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="flex flex-col gap-2 border-t-[0.3px] border-primary pt-4 text-sm leading-5">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatEth(cart.quote.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Desconto do lançamento</dt>
              <dd>(-) {formatEth(cart.quote.discount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Taxa de rede</dt>
              <dd>{formatEth(cart.quote.networkFee)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>Total</dt>
              <dd className="text-lg leading-5 text-text-accent">{formatEth(cart.quote.total)}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-3">
            <p role="status" className="text-[13px] leading-4 text-text-accent empty:hidden">
              {place.isPending
                ? 'Enviando pedido...'
                : status === 'pendente'
                  ? 'Aguardando a confirmação do pagamento...'
                  : status === 'confirmado'
                    ? 'Pagamento confirmado.'
                    : ''}
            </p>
            {outdated && (
              <p role="alert" className="text-[13px] leading-4 text-error">
                Os valores mudaram desde a revisão: o total agora é {formatEth(cart.quote.total)}.
                Confirme o novo total para continuar.
              </p>
            )}
            {unavailable && (
              <p role="alert" className="text-[13px] leading-4 text-error">
                Um item não tem mais a quantidade escolhida. Revise o carrinho antes de pagar.
              </p>
            )}
            {failure && (
              <p role="alert" className="text-[13px] leading-4 text-error">
                {failure}
              </p>
            )}
            {status === 'recusado' ? (
              <button
                type="button"
                onClick={retry}
                className="h-11.25 rounded-lg bg-primary text-base font-bold text-ink hover:bg-primary-dark"
              >
                Tentar novamente
              </button>
            ) : outdated && !unavailable ? (
              <button
                type="button"
                disabled={busy}
                onClick={acceptTotal}
                className="h-11.25 rounded-lg bg-primary text-base font-bold text-ink hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70"
              >
                Confirmar novo total
              </button>
            ) : (
              <button
                type="button"
                disabled={busy || blocked || status === 'confirmado'}
                aria-busy={busy}
                onClick={pay}
                className="h-11.25 rounded-lg bg-primary text-base font-bold text-ink hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70 aria-busy:cursor-wait"
              >
                {busy ? 'Processando...' : `Pagar ${formatEth(cart.quote.total)}`}
              </button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
