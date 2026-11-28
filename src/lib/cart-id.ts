const storageKey = 'kurio:cart-id'

let memoryId: string | null = null

export function getCartId() {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored) return stored
    const created = crypto.randomUUID()
    localStorage.setItem(storageKey, created)
    return created
  } catch {
    memoryId ??= crypto.randomUUID()
    return memoryId
  }
}

const mergeKey = 'kurio:cart-merge-pending'

export function markCartMergePending() {
  try {
    localStorage.setItem(mergeKey, '1')
  } catch {
    return
  }
}

export function isCartMergePending() {
  try {
    return localStorage.getItem(mergeKey) === '1'
  } catch {
    return false
  }
}

export function clearCartMergePending() {
  try {
    localStorage.removeItem(mergeKey)
  } catch {
    return
  }
}
