import { useClerk } from '@clerk/react'
import { clerkEnabled } from '@/lib/clerk'

function useClerkSignOut() {
  const clerk = useClerk()
  return async () => {
    if (clerk.user) await clerk.signOut()
  }
}

function useNoopSignOut() {
  return async () => {}
}

export const useSocialSignOut = clerkEnabled ? useClerkSignOut : useNoopSignOut
