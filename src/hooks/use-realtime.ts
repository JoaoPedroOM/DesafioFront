import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { Socket } from 'socket.io-client'
import { sessionQuery } from '@/api/auth'
import { createRealtimeSync } from '@/lib/realtime-sync'
import { getToken } from '@/lib/session-token'
import type { NftUpdate, Order, RealtimeEvent } from '@/types/api'

const realtimeUrl = import.meta.env.VITE_REALTIME_URL ?? '/'

export function useRealtime() {
  const queryClient = useQueryClient()
  const token = useQuery({ ...sessionQuery(), select: (session) => session?.token ?? null }).data
  const socketRef = useRef<Socket | null>(null)
  const syncRef = useRef<ReturnType<typeof createRealtimeSync> | null>(null)

  useEffect(() => {
    let active = true
    let socket: Socket | null = null
    let connectedBefore = false
    const sync = createRealtimeSync(queryClient)
    syncRef.current = sync

    void import('socket.io-client').then(({ io }) => {
      if (!active) return
      socket = io(realtimeUrl, { path: '/socket.io', transports: ['websocket'] })
      socketRef.current = socket
      socket.on('connect', () => {
        socket?.emit('session', getToken())
        if (connectedBefore) sync.reconcile()
        connectedBefore = true
      })
      socket.on('nft.updated', (event: RealtimeEvent<NftUpdate>) => sync.onNft(event))
      socket.on('order.updated', (event: RealtimeEvent<Order>) => sync.onOrder(event))
    })

    return () => {
      active = false
      socket?.removeAllListeners()
      socket?.disconnect()
      socketRef.current = null
      syncRef.current = null
    }
  }, [queryClient])

  useEffect(() => {
    syncRef.current?.resetOrders()
    socketRef.current?.emit('session', token ?? null)
  }, [token])
}
