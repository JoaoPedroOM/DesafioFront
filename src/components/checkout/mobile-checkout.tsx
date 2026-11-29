import { Link } from '@tanstack/react-router'
import { DropdownMenu } from 'radix-ui'
import MoreIcon from '@/assets/icons/more.svg?react'
import { CartNotices } from '@/components/cart/cart-notices'
import { BackButton } from '@/components/layout/back-button'
import type { useWalletConnection } from '@/hooks/use-wallet-connection'
import { formatEth } from '@/lib/format'
import { networkLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Cart, Wallet, WalletSlot } from '@/types/api'
import { shortAddress } from './checkout-values'
import { ProviderOptions } from './provider-options'

type MobileCheckoutProps = {
  cart: Cart
  wallets: Wallet[]
  slot: WalletSlot | null
  onSlotChange: (slot: WalletSlot) => void
  connection: ReturnType<typeof useWalletConnection>
  alert: string | null
  onConfirm: () => void
}

export function MobileCheckout({
  cart,
  wallets,
  slot,
  onSlotChange,
  connection,
  alert,
  onConfirm,
}: MobileCheckoutProps) {
  return (
    <div className="flex min-h-dvh flex-col pb-8 lg:hidden">
      <header className="relative mx-4 mt-8 flex h-8.75 items-center justify-center">
        <BackButton fallback="/carrinho" />
        <h1 className="text-xl leading-4 font-bold">Pagamento com carteira</h1>
      </header>

      <section aria-labelledby="mobile-wallets" className="mx-4 mt-8 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="mobile-wallets" className="text-base leading-4 font-bold">
            Carteira conectada
          </h2>
          <Link
            to="/carteiras"
            className="text-sm leading-4 font-bold text-text-accent hover:text-primary"
          >
            Trocar carteira
          </Link>
        </div>
        {wallets.length === 0 ? (
          <p className="text-sm leading-5 text-text-secondary">
            Você ainda não tem carteiras cadastradas.{' '}
            <Link to="/carteiras" className="text-text-accent hover:text-primary">
              Cadastrar carteira
            </Link>
          </p>
        ) : (
          <div role="radiogroup" aria-label="Carteira cadastrada" className="flex flex-col gap-4">
            {wallets.map((wallet) => {
              const checked = wallet.slot === slot
              return (
                <div
                  key={wallet.slot}
                  className={cn(
                    'relative flex h-23.25 items-start rounded-[14px] bg-surface-card shadow-[0_20px_20px_#0a060473]',
                    checked && 'outline outline-primary',
                  )}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => onSlotChange(wallet.slot)}
                    className="flex h-full flex-1 items-start gap-4 pt-3.75 pr-12 pl-5 text-left"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'mt-6 flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px]',
                        checked ? 'border-primary' : 'border-secondary',
                      )}
                    >
                      {checked && <span className="size-2 rounded-full bg-primary" />}
                    </span>
                    <span className="flex min-w-0 flex-col gap-1.75">
                      <span className="truncate text-base leading-4 font-bold">{wallet.alias}</span>
                      <span className="text-sm leading-5.5 text-text-secondary">
                        {shortAddress(wallet.address)}
                        <br />
                        Rede {networkLabels[wallet.network]}
                      </span>
                    </span>
                  </button>
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger
                      aria-label={`Opções de ${wallet.alias}`}
                      className="absolute top-8 right-3 flex h-7 w-6 items-center justify-center text-secondary"
                    >
                      <MoreIcon aria-hidden />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content
                        align="end"
                        sideOffset={6}
                        className="z-50 min-w-40 rounded-md border border-border bg-surface-card p-1 text-sm text-foreground shadow-[0_0_20px_#0a060473]"
                      >
                        <DropdownMenu.Item
                          disabled={!checked || connection.status !== 'connected'}
                          onSelect={connection.release}
                          className="cursor-pointer rounded-sm px-3 py-2 outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-surface-raised"
                        >
                          Desconectar
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="mobile-providers" className="mx-4 mt-8 flex flex-col gap-4">
        <h2 id="mobile-providers" className="text-base leading-4 font-bold">
          Carteira e rede
        </h2>
        <ProviderOptions
          variant="mobile"
          selected={connection.selected}
          status={connection.status}
          error={connection.error}
          onChoose={connection.choose}
          onDisconnect={connection.release}
        />
      </section>

      <CartNotices className="mx-4 mt-4" />
      <p className="mx-4 mt-2 flex items-center justify-end gap-4">
        <span className="text-base leading-4 font-bold">Total:</span>
        <span className="text-lg leading-4 font-bold text-text-accent">
          {formatEth(cart.quote.total)}
        </span>
      </p>

      <div className="mx-4 mt-auto flex flex-col gap-3 pt-8">
        {alert && (
          <p role="alert" className="text-[13px] leading-4 text-error">
            {alert}
          </p>
        )}
        <button
          type="button"
          onClick={onConfirm}
          className="flex h-15 items-center justify-center rounded-[40px] bg-linear-to-r from-primary to-primary/80 text-base leading-5 font-bold text-ink"
        >
          Confirmar compra
        </button>
      </div>
    </div>
  )
}
