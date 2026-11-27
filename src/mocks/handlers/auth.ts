import { http, HttpResponse } from 'msw'
import type { ApiError, LoginInput, RegisterInput, Session, SocialLoginInput } from '@/types/api'
import { db, persist } from '../db'
import {
  authenticate,
  createSession,
  hashPassword,
  readToken,
  toUser,
  unauthorized,
} from '../session'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validationError(fields: Record<string, string>) {
  const body: ApiError = {
    code: 'VALIDATION_ERROR',
    message: 'Revise os campos destacados.',
    fields,
  }
  return HttpResponse.json(body, { status: 400 })
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export const authHandlers = [
  http.post('/api/auth/register', async ({ request }) => {
    const input = (await request.json()) as Partial<RegisterInput>
    const name = text(input.name)
    const email = text(input.email).toLowerCase()
    const password = typeof input.password === 'string' ? input.password : ''

    const fields: Record<string, string> = {}
    if (name.length < 3) fields.name = 'Informe um nome de usuário com pelo menos 3 caracteres.'
    if (!emailPattern.test(email)) fields.email = 'Informe um e-mail válido.'
    if (password.length < 8) fields.password = 'A senha precisa ter pelo menos 8 caracteres.'
    if (Object.keys(fields).length) return validationError(fields)

    if (db.users.some((user) => user.email === email)) {
      const body: ApiError = {
        code: 'CONFLICT',
        message: 'Este e-mail já está cadastrado.',
        fields: { email: 'Este e-mail já está cadastrado. Entre com sua conta.' },
      }
      return HttpResponse.json(body, { status: 409 })
    }

    const user = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      avatarUrl: null,
      passwordHash: await hashPassword(password),
    }
    db.users.push(user)
    persist()
    const body: Session = createSession(user)
    return HttpResponse.json(body, { status: 201 })
  }),

  http.post('/api/auth/login', async ({ request }) => {
    const input = (await request.json()) as Partial<LoginInput>
    const email = text(input.email).toLowerCase()
    const password = typeof input.password === 'string' ? input.password : ''

    const fields: Record<string, string> = {}
    if (!emailPattern.test(email)) fields.email = 'Informe um e-mail válido.'
    if (!password) fields.password = 'Informe sua senha.'
    if (Object.keys(fields).length) return validationError(fields)

    const user = db.users.find((item) => item.email === email)
    if (!user || user.passwordHash !== (await hashPassword(password))) {
      return unauthorized('E-mail ou senha inválidos.')
    }
    const body: Session = createSession(user)
    return HttpResponse.json(body)
  }),

  http.post('/api/auth/social', async ({ request }) => {
    const input = (await request.json()) as Partial<SocialLoginInput>
    const email = text(input.email).toLowerCase()
    if (!emailPattern.test(email)) return validationError({ email: 'E-mail inválido.' })

    let user = db.users.find((item) => item.email === email)
    if (!user) {
      user = {
        id: `user-${crypto.randomUUID().slice(0, 8)}`,
        name: text(input.name) || email.split('@')[0],
        email,
        avatarUrl: typeof input.avatarUrl === 'string' ? input.avatarUrl : null,
        passwordHash: '',
      }
      db.users.push(user)
    } else if (!user.avatarUrl && typeof input.avatarUrl === 'string') {
      user.avatarUrl = input.avatarUrl
    }
    persist()
    const body: Session = createSession(user)
    return HttpResponse.json(body)
  }),

  http.get('/api/auth/session', ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const body: Session = {
      user: toUser(auth.user),
      token: auth.session.token,
      expiresAt: auth.session.expiresAt,
    }
    return HttpResponse.json(body)
  }),

  http.post('/api/auth/logout', ({ request }) => {
    const token = readToken(request)
    db.sessions = db.sessions.filter((session) => session.token !== token)
    persist()
    return new HttpResponse(null, { status: 204 })
  }),
]
