import axios, { AxiosError, type AxiosResponse } from 'axios'
import type { ApiError } from '@/types/api'
import { getCartId } from './cart-id'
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
  config.headers.set('X-Cart-Id', getCartId())
  return config
})

function isJson(response: AxiosResponse) {
  return String(response.headers['content-type'] ?? '').includes('application/json')
}

api.interceptors.response.use(
  (response) => {
    if (response.status === 204 || isJson(response)) return response
    return Promise.reject(
      new AxiosError(
        'Resposta inválida da API',
        AxiosError.ERR_BAD_RESPONSE,
        response.config,
        response.request,
        response,
      ),
    )
  },
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.headers.get('Authorization')
    ) {
      clearToken()
      window.dispatchEvent(new Event(sessionExpiredEvent))
    }
    return Promise.reject(error)
  },
)

export function isTimeout(error: unknown) {
  return axios.isAxiosError(error) && (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
}

export function isNotFound(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404
}

export function apiError(error: unknown): ApiError | null {
  if (axios.isAxiosError<ApiError>(error) && error.response?.data?.code) {
    return error.response.data
  }
  return null
}
