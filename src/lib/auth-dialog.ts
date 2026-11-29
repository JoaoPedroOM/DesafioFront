import { useSyncExternalStore } from 'react'
import type { AuthSearch } from './auth-search'

export type AuthDialogRequest = AuthSearch & {
  mode: 'login' | 'register'
}

let request: AuthDialogRequest | null = null
let returnFocus: HTMLElement | null = null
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
  if (!request && document.activeElement instanceof HTMLElement) {
    returnFocus = document.activeElement
  }
  request = { mode: 'login', ...next }
  emit()
}

export function setAuthDialogMode(mode: AuthDialogRequest['mode']) {
  if (request) openAuthDialog({ ...request, mode })
}

export function closeAuthDialog() {
  request = null
  emit()
  const target = returnFocus
  returnFocus = null
  if (target?.isConnected) setTimeout(() => target.focus())
}

export function useAuthDialogRequest() {
  return useSyncExternalStore(subscribe, () => request)
}
