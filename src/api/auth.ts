import { queryOptions } from '@tanstack/react-query'
import axios from 'axios'
import { api } from '@/lib/api'
import { mergeGuestCart } from './cart'
import { clearToken, getToken, setToken } from '@/lib/session-token'
import type { LoginInput, RegisterInput, Session, SocialLoginInput } from '@/types/api'

export const sessionKey = ['session'] as const

export function sessionQuery() {
  return queryOptions({
    queryKey: sessionKey,
    queryFn: async ({ signal }) => {
      if (!getToken()) return null
      try {
        const { data } = await api.get<Session>('/auth/session', { signal })
        return data
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) return null
        throw error
      }
    },
    staleTime: 5 * 60_000,
  })
}

async function startSession(request: Promise<{ data: Session }>) {
  const { data } = await request
  setToken(data.token)
  await mergeGuestCart().catch(() => null)
  return data
}

export function login(input: LoginInput) {
  return startSession(api.post<Session>('/auth/login', input))
}

export function register(input: RegisterInput) {
  return startSession(api.post<Session>('/auth/register', input))
}

export function socialLogin(input: SocialLoginInput) {
  return startSession(api.post<Session>('/auth/social', input))
}

export async function logout() {
  try {
    await api.post('/auth/logout')
  } finally {
    clearToken()
  }
}
