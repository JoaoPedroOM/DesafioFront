import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useRouter } from '@tanstack/react-router'
import ChevronLeftIcon from '@/assets/icons/chevron-left.svg?react'
import { cartQuery } from '@/api/cart'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiError } from '@/lib/api'
import type { Cart } from '@/types/api'
import { AlsoViewed } from './also-viewed'
import { CartRow } from './cart-row'
import { CouponForm } from './coupon-form'
import { MobileCartItem } from './mobile-cart-item'
import { QuoteRows } from './quote-rows'

type Failure = { message: string; version: number }

export function CartPage() {
  const { data: cart, isPending, isError, refetch } = useQuery(cartQuery())
  const [failure, setFailure] = useState<Failure | null>(null)

  const onError = (error: unknown) =>
    setFailure({
      message:
        apiError(error)?.message ?? 'Não foi possível atualizar o carrinho. Tente novamente.',
      version: cart?.version ?? 0,
    })

  const alert =
    failure && cart && failure.version === cart.version ? (
      <p role="alert" className="text-[13px] leading-4 text-error">
        {failure.message}
      </p>
    ) : null

  const state = isPending ? 'loading' : isError ? 'error' : cart.items.length ? 'ready' : 'empty'

  const errorMessage = (
    <Notice text="Não foi possível carregar o carrinho.">
      <Button onClick={() => refetch()}>Tentar novamente</Button>
    </Notice>
  )

  const emptyMessage = (
    <Notice text="Seu carrinho está vazio.">
      <Link to="/" hash="catalogo" className="text-[15px] text-text-accent hover:text-primary">
        Continuar explorando
      </Link>
    </Notice>
  )

  return (
    <>
      <Container className="hidden flex-col gap-24 pt-8 lg:flex">
        <div className="flex flex-col gap-3">
          <h1 className="sr-only">Carrinho de NFTs</h1>
          <nav aria-label="Trilha" className="text-[15px] leading-4 font-bold">
            <Link to="/" className="hover:text-primary">
              Início
            </Link>{' '}
            /{' '}
            <Link to="/" hash="catalogo" className="hover:text-primary">
              Mercado
            </Link>{' '}
            / <span aria-current="page">Carrinho</span>
          </nav>
          {state === 'loading' && <DesktopSkeleton />}
          {state === 'error' && errorMessage}
          {state === 'empty' && emptyMessage}
          {state === 'ready' && cart && (
            <div className="flex items-start justify-between">
              <div className="flex w-195.5 flex-col gap-3">
                <div className="flex justify-between pr-6 text-base leading-4 font-bold">
                  <span className="w-62.5">NFTs</span>
                  <span className="w-19.25">Preço</span>
                  <span className="w-18.75">Edições</span>
                  <span className="w-21.75">Total</span>
                  <span className="w-6" />
                </div>
                <hr className="border-t-[0.3px] border-primary" />
                <ul aria-label="Itens do carrinho" className="flex flex-col gap-3">
                  {cart.items.map((item) => (
                    <CartRow key={item.id} item={item} onError={onError} />
                  ))}
                </ul>
                {alert}
              </div>
              <Summary cart={cart} />
            </div>
          )}
        </div>
        <AlsoViewed excludeIds={cart?.items.map((item) => item.nftId) ?? []} />
      </Container>

      <div className="flex min-h-dvh flex-col lg:hidden">
        <header className="relative mx-7 mt-8 flex h-8.75 items-center justify-center">
          <BackButton />
          <h1 className="text-xl leading-4 font-bold">Carrinho de NFTs</h1>
        </header>
        <div className="flex flex-col gap-5.5 px-7 pt-5 pb-8">
          {state === 'loading' &&
            Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-25 rounded-[14px]" />
            ))}
          {state === 'error' && errorMessage}
          {state === 'empty' && emptyMessage}
          {state === 'ready' && cart && (
            <ul aria-label="Itens do carrinho" className="flex flex-col gap-5.5">
              {cart.items.map((item) => (
                <MobileCartItem key={item.id} item={item} onError={onError} />
              ))}
            </ul>
          )}
          {alert}
        </div>
        {state === 'ready' && cart && (
          <section
            aria-label="Resumo do pedido"
            className="mt-auto flex flex-col gap-6 rounded-t-[40px] bg-surface-card px-6 pt-6 pb-9"
          >
            <CouponForm coupon={cart.coupon} variant="mobile" />
            <QuoteRows quote={cart.quote} variant="mobile" />
            <Link
              to="/pagamento"
              className="flex h-15 items-center justify-center rounded-[40px] bg-linear-to-r from-primary to-primary/80 text-base leading-5 font-bold text-ink"
            >
              Conectar e finalizar
            </Link>
          </section>
        )}
      </div>
    </>
  )
}

function Summary({ cart }: { cart: Cart }) {
  return (
    <aside aria-labelledby="summary-title" className="flex w-83 flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 id="summary-title" className="text-lg leading-4 font-bold">
          Resumo da carteira
        </h2>
        <hr className="border-t-[0.3px] border-primary" />
      </div>
      <CouponForm coupon={cart.coupon} variant="desktop" />
      <QuoteRows quote={cart.quote} variant="desktop" />
      <div className="flex flex-col gap-3">
        <Link
          to="/pagamento"
          className="flex h-10 items-center justify-center rounded-[3px] bg-primary text-[15px] leading-4 font-bold text-ink hover:bg-primary-dark"
        >
          Conectar e finalizar
        </Link>
        <Link
          to="/"
          hash="catalogo"
          className="text-center text-[15px] leading-none text-text-accent hover:text-primary"
        >
          Continuar explorando
        </Link>
      </div>
    </aside>
  )
}

function Notice({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 py-8">
      <p className="text-base">{text}</p>
      {children}
    </div>
  )
}

function DesktopSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando carrinho" className="flex justify-between">
      <div className="flex w-195.5 flex-col gap-3">
        <Skeleton className="h-4 w-full" />
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-17.5 rounded-none" />
        ))}
      </div>
      <div className="flex w-83 flex-col gap-6">
        <Skeleton className="h-7" />
        <Skeleton className="h-16" />
        <Skeleton className="h-28" />
        <Skeleton className="h-10" />
      </div>
    </div>
  )
}

function BackButton() {
  const router = useRouter()
  const className =
    'absolute left-0 flex size-8.75 items-center justify-center rounded-full border border-border bg-surface-raised text-secondary'

  if (router.history.canGoBack()) {
    return (
      <button
        type="button"
        aria-label="Voltar"
        onClick={() => router.history.back()}
        className={className}
      >
        <ChevronLeftIcon aria-hidden />
      </button>
    )
  }
  return (
    <Link to="/" aria-label="Voltar" className={className}>
      <ChevronLeftIcon aria-hidden />
    </Link>
  )
}
