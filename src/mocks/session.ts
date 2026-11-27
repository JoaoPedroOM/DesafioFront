import { HttpResponse } from 'msw'
import type { ApiError, Session, User } from '@/types/api'
import { db, persist } from './db'
import type { MockUser } from './fixtures/users'
import { getScenario } from './scenario'

const sessionMinutes = 30

export async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function toUser({ id, name, email, avatarUrl }: MockUser): User {
  return { id, name, email, avatarUrl }
}

export function createSession(user: MockUser): Session {
  const token = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + sessionMinutes * 60_000).toISOString()
  db.sessions = db.sessions.filter((session) => Date.parse(session.expiresAt) > Date.now())
  db.sessions.push({ token, userId: user.id, expiresAt })
  persist()
  return { user: toUser(user), token, expiresAt }
}

export function unauthorized(message = 'Sua sessão expirou. Entre novamente.') {
  const body: ApiError = { code: 'UNAUTHORIZED', message }
  return HttpResponse.json(body, { status: 401 })
}

export function readToken(request: Request) {
  const header = request.headers.get('Authorization')
  return header?.startsWith('Bearer ') ? header.slice(7) : null
}

export function authenticate(request: Request) {
  const token = readToken(request)
  if (!token || getScenario() === 'sessao-expirada') return null
  const session = db.sessions.find((item) => item.token === token)
  if (!session || Date.parse(session.expiresAt) <= Date.now()) return null
  const user = db.users.find((item) => item.id === session.userId)
  return user ? { user, session } : null
}
