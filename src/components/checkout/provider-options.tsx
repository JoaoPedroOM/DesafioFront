import { useId } from 'react'
import WalletIcon from '@/assets/icons/wallet.svg?react'
import type { ConnectionStatus } from '@/hooks/use-wallet-connection'
import { walletProviderLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import { walletProviders, type WalletProvider } from '@/types/api'

type ProviderOptionsProps = {
  variant: 'desktop' | 'mobile'
  selected: WalletProvider | null
  status: ConnectionStatus
  error: string | null
  onChoose: (provider: WalletProvider) => void
  onDisconnect: () => void
}

const statusText: Record<ConnectionStatus, string> = {
  idle: '',
  connecting: 'Conectando...',
  connected: 'Conectada',
  refused: 'Conexão recusada',
}

const marks: Record<WalletProvider, string> = {
  walletconnect: 'W',
  metamask: 'M',
  coinbase: '',
}

function Radio({ checked, size }: { checked: boolean; size: 'desktop' | 'mobile' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border-[1.5px]',
        size === 'desktop' ? 'size-4 border-primary' : 'size-4 border-secondary',
        checked && 'border-primary',
      )}
    >
      {checked && (
        <span
          className={cn('rounded-full bg-primary', size === 'desktop' ? 'size-2.5' : 'size-2')}
        />
      )}
    </span>
  )
}

export function ProviderOptions({
  variant,
  selected,
  status,
  error,
  onChoose,
  onDisconnect,
}: ProviderOptionsProps) {
  const desktop = variant === 'desktop'
  const statusId = useId()

  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label="Carteira para pagamento"
        className={cn('flex flex-col', desktop ? 'gap-3' : 'gap-4')}
      >
        {walletProviders.map((provider) => {
          const checked = selected === provider
          const label = walletProviderLabels[provider]
          return (
            <button
              key={provider}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-describedby={checked ? statusId : undefined}
              onClick={() => onChoose(provider)}
              className={cn(
                'flex items-center text-left text-[15px] leading-4',
                desktop
                  ? 'h-11.25 gap-3 rounded-[3px] border px-3'
                  : 'h-16.25 gap-4 rounded-[15px] bg-surface-card px-5 shadow-[0_0_20px_#0a060473]',
                desktop && (checked ? 'border-primary' : 'border-border hover:border-border-soft'),
                !desktop && checked && 'outline outline-primary',
              )}
            >
              {desktop && <Radio checked={checked} size="desktop" />}
              {!desktop && (
                <span
                  aria-hidden
                  className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-surface-raised text-sm font-bold text-text-accent"
                >
                  {marks[provider] || <WalletIcon className="size-5 text-primary" />}
                </span>
              )}
              <span className="flex flex-1 flex-col gap-1">
                {label}
                {checked && status !== 'idle' && (
                  <span
                    className={cn(
                      'text-xs leading-4',
                      status === 'refused' ? 'text-error' : 'text-text-accent',
                    )}
                  >
                    {statusText[status]}
                  </span>
                )}
              </span>
              {!desktop && <Radio checked={checked} size="mobile" />}
            </button>
          )
        })}
      </div>
      <div id={statusId} role="status" className="flex items-center justify-between gap-3">
        {error ? (
          <span className="text-[13px] leading-4 text-error">{error}</span>
        ) : status === 'connected' && selected ? (
          <span className="text-[13px] leading-4 text-success">
            {walletProviderLabels[selected]} conectada.
          </span>
        ) : null}
        {status === 'connected' && desktop && (
          <button
            type="button"
            onClick={onDisconnect}
            className="text-[13px] leading-4 text-text-accent hover:text-primary"
          >
            Desconectar
          </button>
        )}
      </div>
    </div>
  )
}
