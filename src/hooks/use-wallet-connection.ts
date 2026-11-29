import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { connectWallet, disconnectWallet } from '@/api/orders'
import { apiError } from '@/lib/api'
import type { WalletConnection, WalletProvider } from '@/types/api'

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'refused'

export function useWalletConnection() {
  const [selected, setSelected] = useState<WalletProvider | null>(null)
  const [connection, setConnection] = useState<WalletConnection | null>(null)
  const latest = useRef<WalletProvider | null>(null)
  const connect = useMutation({ mutationFn: connectWallet })
  const disconnect = useMutation({ mutationFn: disconnectWallet })

  const choose = (provider: WalletProvider) => {
    if (provider === latest.current && (connection || connect.isPending)) return
    latest.current = provider
    setSelected(provider)
    setConnection(null)
    connect.mutate(provider, {
      onSuccess: (result) => {
        if (latest.current === provider) setConnection(result)
      },
    })
  }

  const release = () => {
    latest.current = null
    setSelected(null)
    setConnection(null)
    connect.reset()
    disconnect.mutate()
  }

  const status: ConnectionStatus = connect.isPending
    ? 'connecting'
    : connection
      ? 'connected'
      : connect.isError && selected
        ? 'refused'
        : 'idle'

  return {
    selected,
    connection,
    status,
    error:
      status === 'refused'
        ? (apiError(connect.error)?.message ??
          'Não foi possível conectar a carteira. Tente novamente.')
        : null,
    choose,
    release,
  }
}
