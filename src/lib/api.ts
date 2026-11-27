import axios from 'axios'
import type { ApiError } from '@/types/api'
import { clearToken, getToken } from './session-token'

export const sessionExpiredEvent = 'kurio:session-expired'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 10_000,
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  if (
    axios.isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers.get('Authorization')
  ) {
    clearToken()
    window.dispatchEvent(new Event(sessionExpiredEvent))
  }
  return Promise.reject(error)
})

export function isNotFound(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404
}

export function apiError(error: unknown): ApiError | null {
  if (axios.isAxiosError<ApiError>(error) && error.response?.data?.code) {
    return error.response.data
  }
  return null
}
