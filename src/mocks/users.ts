import { db } from './db'

export const usernamePattern = /^[a-z0-9_]{3,20}$/

export function uniqueUsername(email: string) {
  const base = (email.split('@')[0] ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 16)
    .padEnd(3, '0')
  let candidate = base
  let suffix = 1
  while (db.users.some((user) => user.username === candidate)) {
    suffix += 1
    candidate = `${base}${suffix}`
  }
  return candidate
}
