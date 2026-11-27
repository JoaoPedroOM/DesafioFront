import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 10_000,
  withCredentials: true,
})

export function isNotFound(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404
}
