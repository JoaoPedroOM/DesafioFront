import { http, HttpResponse } from 'msw'
import type { PasswordInput, Profile, ProfileInput } from '@/types/api'
import { db, persist } from '../db'
import type { MockUser } from '../fixtures/users'
import { authenticate, hashPassword, unauthorized } from '../session'
import { usernamePattern } from '../users'
import { conflict, emailPattern, text, validationError } from '../validation'

export const ensPattern = /^[a-z0-9-]{3,}$/

const avatarPattern = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
const maxAvatarLength = 700_000

function toProfile(user: MockUser): Profile {
  const { id, name, username, email, ensName, walletAlias, avatarUrl } = user
  return { id, name, username, email, ensName, walletAlias, avatarUrl }
}

export const profileHandlers = [
  http.get('/api/profile', ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    return HttpResponse.json(toProfile(auth.user))
  }),

  http.put('/api/profile', async ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const input = (await request.json()) as Partial<ProfileInput>
    const name = text(input.name)
    const username = text(input.username).toLowerCase()
    const email = text(input.email).toLowerCase()
    const ensName = text(input.ensName).toLowerCase()
    const walletAlias = text(input.walletAlias)
    const avatarUrl = typeof input.avatarUrl === 'string' ? input.avatarUrl : null

    const fields: Record<string, string> = {}
    if (name.length < 3) fields.name = 'Informe um nome com pelo menos 3 caracteres.'
    if (!usernamePattern.test(username)) {
      fields.username = 'Use de 3 a 20 caracteres: letras minúsculas, números ou _.'
    }
    if (!emailPattern.test(email)) fields.email = 'Informe um e-mail válido.'
    if (!ensPattern.test(ensName)) {
      fields.ensName = 'Use pelo menos 3 caracteres: letras minúsculas, números ou hífen.'
    }
    if (walletAlias.length < 2 || walletAlias.length > 30) {
      fields.walletAlias = 'Informe um apelido com 2 a 30 caracteres.'
    }
    if (
      avatarUrl &&
      avatarUrl !== auth.user.avatarUrl &&
      (!avatarPattern.test(avatarUrl) || avatarUrl.length > maxAvatarLength)
    ) {
      fields.avatarUrl = 'Envie uma imagem PNG, JPG ou WebP de até 2 MB.'
    }
    if (Object.keys(fields).length) return validationError(fields)

    const others = db.users.filter((user) => user.id !== auth.user.id)
    if (others.some((user) => user.username === username)) {
      return conflict('Este nome de usuário já está em uso.', {
        username: 'Este nome de usuário já está em uso.',
      })
    }
    if (others.some((user) => user.email === email)) {
      return conflict('Este e-mail já está em uso.', { email: 'Este e-mail já está em uso.' })
    }

    Object.assign(auth.user, { name, username, email, ensName, walletAlias, avatarUrl })
    persist()
    return HttpResponse.json(toProfile(auth.user))
  }),

  http.put('/api/profile/password', async ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const input = (await request.json()) as Partial<PasswordInput>
    const currentPassword = typeof input.currentPassword === 'string' ? input.currentPassword : ''
    const newPassword = typeof input.newPassword === 'string' ? input.newPassword : ''

    const fields: Record<string, string> = {}
    if (!currentPassword) fields.currentPassword = 'Informe sua senha atual.'
    if (newPassword.length < 8) fields.newPassword = 'A senha precisa ter pelo menos 8 caracteres.'
    if (Object.keys(fields).length) return validationError(fields)

    if (auth.user.passwordHash !== (await hashPassword(currentPassword))) {
      return validationError({ currentPassword: 'Senha atual incorreta.' })
    }
    if (currentPassword === newPassword) {
      return validationError({ newPassword: 'A nova senha precisa ser diferente da atual.' })
    }

    auth.user.passwordHash = await hashPassword(newPassword)
    persist()
    return new HttpResponse(null, { status: 204 })
  }),
]
