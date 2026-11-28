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
