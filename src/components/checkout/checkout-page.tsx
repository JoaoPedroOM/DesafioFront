import { useRef, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cartQuery } from '@/api/cart'
import { profileQuery } from '@/api/profile'
import { walletsQuery } from '@/api/wallets'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useWalletConnection } from '@/hooks/use-wallet-connection'
import type { Cart, CheckoutBuyer, Profile, Wallet, Wallets, WalletProvider } from '@/types/api'
import { CartNotices } from '@/components/cart/cart-notices'
import { BuyerForm } from './buyer-form'
import {
  toBuyer,
  toCheckoutValues,
  validateCheckout,
  type CheckoutErrors,
  type CheckoutValues,
} from './checkout-values'
import { MobileCheckout } from './mobile-checkout'
import { OrderSummary } from './order-summary'
import { ProviderOptions } from './provider-options'
import { ReviewDialog } from './review-dialog'

export function CheckoutPage() {
  const cart = useQuery(cartQuery())
  const profile = useQuery(profileQuery())
  const wallets = useQuery(walletsQuery())
  const failed = cart.isError || profile.isError || wallets.isError

  if (cart.data && profile.data && wallets.data) {
    return <CheckoutContent cart={cart.data} profile={profile.data} wallets={wallets.data} />
  }

  if (failed) {
    return (
      <Notice text="Não foi possível carregar o pagamento.">
        <Button
          onClick={() => {
            void cart.refetch()
            void profile.refetch()
            void wallets.refetch()
          }}
        >
          Tentar novamente
        </Button>
      </Notice>
    )
  }

  return (
    <Container aria-busy className="flex flex-col gap-8 pt-8 lg:flex-row">
      <span className="sr-only">Carregando pagamento...</span>
      <div className="grid flex-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-19.75" />
        ))}
      </div>
      <Skeleton className="h-150 lg:w-101.25" />
    </Container>
  )
}

function Notice({ text, children }: { text: string; children: ReactNode }) {
  return (
    <Container className="flex flex-col items-start gap-4 pt-8">
      <h1 className="text-xl leading-6 font-bold">Pagamento</h1>
      <p className="text-base leading-6 text-text-secondary">{text}</p>
      {children}
    </Container>
  )
}

type Review = { buyer: CheckoutBuyer; provider: WalletProvider }

type CheckoutContentProps = {
  cart: Cart
  profile: Profile
  wallets: Wallets
}

const connectFirst = 'Conecte uma carteira em “Carteira e rede” para continuar.'

function CheckoutContent({ cart, profile, wallets }: CheckoutContentProps) {
  const connection = useWalletConnection()
  const registered = [wallets.principal, wallets.secundaria].filter(
    (wallet): wallet is Wallet => wallet !== null,
  )
  const [values, setValues] = useState<CheckoutValues>(() =>
    toCheckoutValues(registered[0] ?? null, profile.username),
  )
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [useSecondary, setUseSecondary] = useState(false)
  const [slot, setSlot] = useState(registered[0]?.slot ?? null)
  const [alert, setAlert] = useState<string | null>(null)
  const [review, setReview] = useState<Review | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  const change = <K extends keyof CheckoutValues>(name: K, value: CheckoutValues[K]) => {
    setAlert(null)
    setErrors((current) => ({ ...current, [name]: undefined }))
    setValues((current) => ({ ...current, [name]: value }))
  }

  const toggleSecondary = (checked: boolean) => {
    setUseSecondary(checked)
    setErrors({})
    setValues((current) => ({
      ...toCheckoutValues(checked ? wallets.secundaria : wallets.principal, profile.username),
      note: current.note,
    }))
  }

  const open = (buyer: CheckoutBuyer | null) => {
    if (!buyer) return
    if (connection.status !== 'connected' || !connection.selected) {
      setAlert(connectFirst)
      return
    }
    setAlert(null)
    returnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setReview({ buyer, provider: connection.selected })
  }

  const confirmDesktop = () => {
    const next = validateCheckout(values)
    setErrors(next)
    if (Object.keys(next).length > 0) {
      setAlert('Revise os campos destacados.')
      return
    }
    open(toBuyer(values))
  }

  const confirmMobile = () => {
    const wallet = registered.find((item) => item.slot === slot)
    if (!wallet) {
      setAlert('Cadastre uma carteira para continuar.')
      return
    }
    const walletValues = toCheckoutValues(wallet, profile.username)
    if (Object.keys(validateCheckout(walletValues)).length > 0) {
      setAlert('Os dados desta carteira estão incompletos. Atualize em Carteiras.')
      return
    }
    open(toBuyer(walletValues))
  }

  if (cart.items.length === 0 && !review) {
    return (
      <Notice text="Seu carrinho está vazio.">
        <Link to="/" hash="catalogo" className="text-[15px] text-text-accent hover:text-primary">
          Continuar explorando
        </Link>
      </Notice>
    )
  }

  return (
    <>
      <Container className="hidden flex-col gap-3 pt-8 lg:flex">
        <h1 className="sr-only">Pagamento</h1>
        <nav aria-label="Trilha" className="text-[15px] leading-4 font-bold">
          <Link to="/" className="hover:text-primary">
            Início
          </Link>{' '}
          /{' '}
          <Link to="/" hash="catalogo" className="hover:text-primary">
            Mercado
          </Link>{' '}
          / <span aria-current="page">Pagamento</span>
        </nav>
        <CartNotices />
        <div className="mt-6 flex items-start gap-8">
          <BuyerForm
            values={values}
            errors={errors}
            hasWallet={registered.length > 0}
            useSecondary={useSecondary}
            canUseSecondary={Boolean(wallets.principal && wallets.secundaria)}
            onChange={change}
            onToggleSecondary={toggleSecondary}
          />
          <OrderSummary cart={cart}>
            <ProviderOptions
              variant="desktop"
              selected={connection.selected}
              status={connection.status}
              error={connection.error}
              onChoose={(provider) => {
                setAlert(null)
                connection.choose(provider)
              }}
              onDisconnect={connection.release}
            />
            {alert && (
              <p role="alert" className="text-[13px] leading-4 text-error">
                {alert}
              </p>
            )}
            <button
              type="button"
              onClick={confirmDesktop}
              className="h-11.25 rounded-lg bg-primary text-base leading-4 font-bold text-ink hover:bg-primary-dark"
            >
              Confirmar compra
            </button>
          </OrderSummary>
        </div>
      </Container>

      <MobileCheckout
        cart={cart}
        wallets={registered}
        slot={slot}
        onSlotChange={(next) => {
          setAlert(null)
          setSlot(next)
        }}
        connection={{
          ...connection,
          choose: (provider) => {
            setAlert(null)
            connection.choose(provider)
          },
        }}
        alert={alert}
        onConfirm={confirmMobile}
      />

      {review && (
        <ReviewDialog
          userId={profile.id}
          cart={cart}
          buyer={review.buyer}
          provider={review.provider}
          onClose={() => {
            setReview(null)
            const target = returnFocus.current
            if (target?.isConnected) setTimeout(() => target.focus())
          }}
        />
      )}
    </>
  )
}
