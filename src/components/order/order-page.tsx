import { useEffect, useRef, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import CloseIcon from '@/assets/icons/close.svg?react'
import ThankYouIcon from '@/assets/icons/thank-you.svg?react'
import { orderQuery } from '@/api/orders'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { shortAddress } from '@/components/checkout/checkout-values'
import { isNotFound } from '@/lib/api'
import { formatDate, formatEth } from '@/lib/format'
import { networkLabels, walletProviderLabels } from '@/lib/labels'
import type { Order } from '@/types/api'

export function OrderPage({ orderId }: { orderId: string }) {
  const order = useQuery(orderQuery(orderId))
  const status = order.data?.status

  if (order.data && status === 'confirmado') return <Receipt order={order.data} />

  return (
    <Shell>
      {order.isPending ? (
        <div aria-busy className="flex flex-col items-center gap-4 px-9 py-11">
          <span className="sr-only">Carregando pedido...</span>
          <Skeleton className="size-20 rounded-full" />
          <Skeleton className="h-4 w-full max-w-80" />
          <Skeleton className="mt-6 h-40 w-full" />
        </div>
      ) : order.isError ? (
        <Message
          title={
            isNotFound(order.error) ? 'Pedido não encontrado' : 'Não foi possível carregar o pedido'
          }
          text={
            isNotFound(order.error)
              ? 'Confira o endereço ou volte ao início.'
              : 'Verifique sua conexão e tente novamente.'
          }
        >
          {isNotFound(order.error) ? (
            <Button asChild>
              <Link to="/">Voltar ao início</Link>
            </Button>
          ) : (
            <Button onClick={() => order.refetch()}>Tentar novamente</Button>
          )}
        </Message>
      ) : status === 'recusado' ? (
        <Message
          title="Pagamento recusado"
          text={order.data?.failureReason ?? 'O pagamento foi recusado.'}
        >
          <Button asChild>
            <Link to="/pagamento">Voltar ao pagamento</Link>
          </Button>
        </Message>
      ) : (
        <Message
          title="Aguardando a confirmação do pagamento"
          text="O recibo aparece aqui assim que a carteira confirmar a transação."
          live
        />
      )}
    </Shell>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <Container className="flex justify-center pt-8 lg:pt-14">
      <article className="relative w-full max-w-144.5 bg-surface-card">
        <Link
          to="/"
          aria-label="Fechar e voltar ao início"
          className="absolute top-6 right-6 text-primary hover:text-primary-light"
        >
          <CloseIcon aria-hidden />
        </Link>
        {children}
        <span aria-hidden className="block h-2.5 bg-primary" />
      </article>
    </Container>
  )
}

function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return ref
}

type MessageProps = {
  title: string
  text: string
  live?: boolean
  children?: ReactNode
}

function Message({ title, text, live, children }: MessageProps) {
  const heading = useFocusOnMount<HTMLHeadingElement>()

  return (
    <div className="flex flex-col items-center gap-4 px-9 pt-14 pb-12 text-center">
      <ThankYouIcon aria-hidden className="size-20 text-primary opacity-60" />
      <h1 ref={heading} tabIndex={-1} className="text-base leading-5 font-bold outline-none">
        {title}
      </h1>
      <p role={live ? 'status' : undefined} className="text-sm leading-5 text-text-secondary">
        {text}
      </p>
      {children}
    </div>
  )
}

function Receipt({ order }: { order: Order }) {
  const heading = useFocusOnMount<HTMLHeadingElement>()
  const hasDiscount = Number(order.quote.discount) > 0
  const meta = [
    { label: 'ID da transação', value: shortAddress(order.transactionHash ?? order.id) },
    { label: 'Data', value: formatDate(order.updatedAt) },
    { label: 'Total', value: formatEth(order.quote.total) },
    { label: 'Carteira', value: walletProviderLabels[order.provider] },
  ]

  return (
    <Shell>
      <header className="flex min-h-39 flex-col items-center gap-4 px-9 pt-6 pb-5">
        <ThankYouIcon aria-hidden className="size-20 shrink-0 text-primary" />
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-center text-base leading-4 font-bold text-text-secondary outline-none"
        >
          Seus NFTs agora estão na sua carteira
        </h1>
      </header>
      <hr className="border-primary" />
      <dl className="grid grid-cols-2 gap-4 px-9 py-4 sm:flex sm:h-16.25 sm:items-center sm:justify-between sm:gap-4 sm:py-1">
        {meta.map((item, index) => (
          <div key={item.label} className="flex items-center gap-4">
            {index > 0 && <span aria-hidden className="hidden h-7.75 w-px bg-primary sm:block" />}
            <div className="flex flex-col gap-1">
              <dt className="text-sm leading-4 font-bold text-text-secondary">{item.label}</dt>
              <dd className="text-[15px] leading-5 text-text-secondary">{item.value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <hr className="border-primary" />
      <section
        aria-labelledby="receipt-details"
        className="flex flex-col gap-3 px-5 pt-5 pb-12 sm:px-11"
      >
        <h2 id="receipt-details" className="text-[15px] leading-4 font-bold">
          Detalhes da transação
        </h2>
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 text-base leading-4 font-bold sm:gap-x-6">
          <span>NFTs</span>
          <span className="w-17 text-center">Edições</span>
          <span className="min-w-21 text-right whitespace-nowrap">Subtotal</span>
        </div>
        <ul aria-label="NFTs comprados" className="flex flex-col gap-3">
          {order.items.map((item) => (
            <li
              key={`${item.nftId}-${item.edition}`}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 sm:gap-x-6"
            >
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <img
                  src={item.image}
                  alt=""
                  className="hidden size-17.5 shrink-0 rounded-lg object-cover sm:block"
                />
                <div className="flex min-w-0 flex-col gap-1.5">
                  <p className="text-base leading-5 font-bold sm:truncate sm:leading-4">
                    {item.name}
                  </p>
                  <p className="text-sm leading-4 text-secondary sm:truncate">
                    ID do token: {item.tokenId}
                  </p>
                </div>
              </div>
              <span className="w-12 text-center text-sm leading-4 text-text-secondary sm:w-17">
                (x {item.quantity})
              </span>
              <span className="min-w-21 text-right text-lg leading-4 font-bold whitespace-nowrap text-text-accent">
                {formatEth(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 ml-auto flex w-full max-w-80 flex-col gap-3 text-[15px] leading-4">
          {hasDiscount && (
            <div className="flex items-center justify-between">
              <dt>Desconto do lançamento</dt>
              <dd>(-) {formatEth(order.quote.discount)}</dd>
            </div>
          )}
          <div className="flex items-center justify-between">
            <dt>Taxa de rede</dt>
            <dd className="text-lg leading-4">{formatEth(order.quote.networkFee)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-base font-bold">Total</dt>
            <dd className="text-lg leading-4 font-bold text-text-accent">
              {formatEth(order.quote.total)}
            </dd>
          </div>
        </dl>
        <p className="mx-auto mt-6 max-w-104 text-center text-sm leading-6 text-text-secondary">
          Transação confirmada na {networkLabels[order.buyer.network]}. A propriedade foi
          transferida para sua carteira conectada e registrada na rede.
        </p>
        <button
          type="button"
          aria-disabled="true"
          className="mx-auto mt-2 h-11 w-42.5 rounded-[3px] bg-primary text-[15px] leading-4 font-bold text-ink"
        >
          Ver no Etherscan
          <span className="sr-only"> (indisponível)</span>
        </button>
      </section>
    </Shell>
  )
}
