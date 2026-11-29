type Attempt = { payload: string; key: string }

const storageKey = (userId: string) => `kurio:checkout-attempt:${userId}`

export function readAttempt(userId: string): Attempt | null {
  try {
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Attempt>
    return typeof parsed.payload === 'string' && typeof parsed.key === 'string'
      ? { payload: parsed.payload, key: parsed.key }
      : null
  } catch {
    return null
  }
}

export function saveAttempt(userId: string, attempt: Attempt) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(attempt))
  } catch {
    return
  }
}

export function clearAttempt(userId: string) {
  try {
    localStorage.removeItem(storageKey(userId))
  } catch {
    return
  }
}
