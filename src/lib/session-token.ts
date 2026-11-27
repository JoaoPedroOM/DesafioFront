const storageKey = 'kurio:session-token'

export function getToken() {
  try {
    return localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

export function setToken(token: string) {
  try {
    localStorage.setItem(storageKey, token)
  } catch {
    return
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(storageKey)
  } catch {
    return
  }
}
