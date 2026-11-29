import { useSyncExternalStore } from 'react'

export type CartNotice = { nftId: string; message: string }

let notices: CartNotice[] = []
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

export function pushCartNotice(notice: CartNotice) {
  notices = [...notices.filter((item) => item.nftId !== notice.nftId), notice]
  emit()
}

export function clearCartNotices() {
  if (notices.length === 0) return
  notices = []
  emit()
}

export function useCartNotices() {
  return useSyncExternalStore(subscribe, () => notices)
}
