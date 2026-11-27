import { safeRedirect } from './require-auth'

export type AuthSearch = {
  redirect?: string
  motivo?: 'expirada'
}

export function validateAuthSearch(search: Record<string, unknown>): AuthSearch {
  return {
    redirect: safeRedirect(search.redirect),
    motivo: search.motivo === 'expirada' ? 'expirada' : undefined,
  }
}
