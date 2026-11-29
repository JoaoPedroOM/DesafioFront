import { toSocketIo } from '@mswjs/socket.io-binding'
import { ws } from 'msw'
import type { RealtimeEvent, RealtimeEventType } from '@/types/api'
import { db } from './db'

type Client = {
  io: ReturnType<typeof toSocketIo>
  close: () => void
  userId: string | null
}

type Published = { event: RealtimeEvent<unknown>; userId: string | null }

const pingIntervalMs = 20_000
const clients = new Set<Client>()
let last: Published | null = null

function userFromToken(token: unknown) {
  if (typeof token !== 'string') return null
  const session = db.sessions.find(
    (item) => item.token === token && Date.parse(item.expiresAt) > Date.now(),
  )
  return session?.userId ?? null
}

function deliver({ event, userId }: Published) {
  clients.forEach((client) => {
    if (userId && client.userId !== userId) return
    client.io.client.emit(event.type, event)
  })
}

const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
const channel = ws.link(`${protocol}://${location.host}`)

export const realtimeHandler = channel.addEventListener('connection', (connection) => {
  if (!connection.client.url.pathname.startsWith('/socket.io')) {
    connection.server.connect()
    return
  }
  const io = toSocketIo(connection)
  const client: Client = { io, close: () => connection.client.close(), userId: null }
  clients.add(client)
  const ping = setInterval(() => connection.client.send('2'), pingIntervalMs)
  connection.client.addEventListener('close', () => {
    clearInterval(ping)
    clients.delete(client)
  })
  io.client.on('session', (_event, token) => {
    client.userId = userFromToken(token)
  })
})

export function publish<T>(
  type: RealtimeEventType,
  resourceId: string,
  version: number,
  data: T,
  userId: string | null = null,
) {
  const event: RealtimeEvent<T> = {
    id: crypto.randomUUID(),
    type,
    resourceId,
    version,
    emittedAt: new Date().toISOString(),
    data,
  }
  last = { event, userId }
  deliver(last)
  return event
}

export function replayLastEvent() {
  if (last) deliver(last)
  return last?.event ?? null
}

export function dropConnections() {
  clients.forEach((client) => client.close())
}

export function connectedClients() {
  return clients.size
}
