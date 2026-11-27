export const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

export const clerkEnabled = Boolean(clerkPublishableKey)

const redirectKey = 'kurio:social-redirect'

export function saveSocialRedirect(redirect?: string) {
  try {
    sessionStorage.setItem(redirectKey, redirect ?? '/')
  } catch {
    return
  }
}

export function takeSocialRedirect() {
  try {
    const value = sessionStorage.getItem(redirectKey)
    sessionStorage.removeItem(redirectKey)
    return value ?? '/'
  } catch {
    return '/'
  }
}
