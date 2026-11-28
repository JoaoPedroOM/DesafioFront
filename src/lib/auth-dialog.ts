import { useSyncExternalStore } from 'react'
import type { AuthSearch } from './auth-search'

export type AuthDialogRequest = AuthSearch & {
  mode: 'login' | 'register'
}

let request: AuthDialogRequest | null = null
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function openAuthDialog(next: Partial<AuthDialogRequest> = {}) {
  request = { mode: 'login', ...next }
  emit()
}

export function setAuthDialogMode(mode: AuthDialogRequest['mode']) {
  if (request) openAuthDialog({ ...request, mode })
}

export function closeAuthDialog() {
  request = null
  emit()
}

export function useAuthDialogRequest() {
  return useSyncExternalStore(subscribe, () => request)
}
