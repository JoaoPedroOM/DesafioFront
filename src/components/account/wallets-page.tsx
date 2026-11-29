import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { walletsQuery } from '@/api/wallets'
import { Skeleton } from '@/components/ui/skeleton'
import type { Wallets } from '@/types/api'
import { AccountLayout } from './account-layout'
import { WalletForm } from './wallet-form'
import { emptyWallet, toWalletValues, type WalletValues } from './wallet-values'

const addClass = 'text-base leading-4 font-medium text-text-accent hover:text-primary'

export function WalletsPage() {
  const wallets = useQuery(walletsQuery())

  return (
    <AccountLayout>
      {wallets.data ? (
        <WalletSections wallets={wallets.data} />
      ) : wallets.isError ? (
        <div role="alert" className="flex flex-col items-start gap-4">
          <p className="text-sm leading-5 text-text-secondary">
            Não foi possível carregar suas carteiras.
          </p>
          <button
            type="button"
            onClick={() => wallets.refetch()}
            className="h-10 rounded-[3px] bg-primary px-6 text-sm font-bold text-ink hover:bg-primary-dark"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <div aria-busy className="flex flex-col gap-8">
          <span className="sr-only">Carregando carteiras...</span>
          <Skeleton className="h-9.75 w-full max-w-162" />
          <div className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 10 }, (_, index) => (
              <Skeleton key={index} className="h-19.75" />
            ))}
          </div>
        </div>
      )}
    </AccountLayout>
  )
}

function WalletSections({ wallets }: { wallets: Wallets }) {
  const { principal, secundaria } = wallets
  const [addingPrincipal, setAddingPrincipal] = useState(false)
  const [secondaryForm, setSecondaryForm] = useState<WalletValues | null>(null)
  const [sameAsPrincipal, setSameAsPrincipal] = useState(false)
  const [secondaryKey, setSecondaryKey] = useState(0)
  const secondaryDraft = useRef<WalletValues | null>(null)
  const beforeCopy = useRef<WalletValues | null>(null)
  const showPrincipal = Boolean(principal) || addingPrincipal
  const secondaryValues = secondaryForm ?? (secundaria ? toWalletValues(secundaria) : null)

  const toggleSame = (checked: boolean) => {
    setSameAsPrincipal(checked)
    if (!principal) return
    if (checked) {
      beforeCopy.current = secondaryDraft.current ?? secondaryValues
      setSecondaryForm(toWalletValues(principal))
    } else {
      setSecondaryForm(
        beforeCopy.current ?? (secundaria ? toWalletValues(secundaria) : { ...emptyWallet }),
      )
      beforeCopy.current = null
    }
    secondaryDraft.current = null
    setSecondaryKey((key) => key + 1)
  }

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="principal-title" className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <h1 id="principal-title" className="text-[17px] leading-4 font-bold">
              Carteira principal
            </h1>
            {!showPrincipal && (
              <button type="button" onClick={() => setAddingPrincipal(true)} className={addClass}>
                Adicionar
              </button>
            )}
          </div>
          <p className="text-sm leading-[15px] text-text-secondary">
            Estas carteiras ficam disponíveis no pagamento e para receber NFTs comprados.
          </p>
        </div>
        {showPrincipal ? (
          <WalletForm
            slot="principal"
            title="Carteira principal"
            initial={principal ? toWalletValues(principal) : emptyWallet}
          />
        ) : (
          <p className="text-sm leading-[15px] text-text-secondary">
            Você ainda não adicionou uma carteira principal.
          </p>
        )}
      </section>

      <section aria-labelledby="secundaria-title" className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="secundaria-title" className="text-[17px] leading-4 font-bold">
            Carteira secundária
          </h2>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm leading-4">
              <input
                type="checkbox"
                checked={sameAsPrincipal}
                disabled={!principal}
                onChange={(event) => toggleSame(event.target.checked)}
                className="size-4 shrink-0 appearance-none rounded-full border-[1.5px] border-primary bg-clip-content p-0.5 checked:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
              />
              Igual à carteira principal
            </label>
            {!secondaryValues && (
              <button
                type="button"
                onClick={() => setSecondaryForm({ ...emptyWallet })}
                className={addClass}
              >
                Adicionar
              </button>
            )}
          </div>
        </div>
        {secondaryValues ? (
          <div className="mt-5">
            <WalletForm
              key={secondaryKey}
              onValuesChange={(values) => {
                secondaryDraft.current = values
              }}
              slot="secundaria"
              title="Carteira secundária"
              initial={secondaryValues}
            />
          </div>
        ) : (
          <p className="text-sm leading-[15px] text-text-secondary">
            Você ainda não adicionou uma carteira secundária.
          </p>
        )}
      </section>
    </div>
  )
}
