import type { ReactNode } from 'react'
import { ClerkProvider } from '@clerk/react'
import { clerkPublishableKey } from '@/lib/clerk'

export function SocialAuthProvider({ children }: { children: ReactNode }) {
  if (!clerkPublishableKey) return children
  return (
    <ClerkProvider publishableKey={clerkPublishableKey} afterSignOutUrl="/">
      {children}
    </ClerkProvider>
  )
}
