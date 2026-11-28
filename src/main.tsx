import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { SocialAuthProvider } from '@/components/auth/social-auth-provider'
import { queryClient } from '@/lib/query-client'
import { router } from './router'
import './index.css'

async function enableMocking() {
  if (import.meta.env.VITE_API_MOCKING !== 'enabled') return
  const { startMocks } = await import('@/mocks/browser')
  await startMocks()
}

enableMocking()
  .catch((error: unknown) => console.error('Não foi possível iniciar a API simulada (MSW).', error))
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <SocialAuthProvider>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </SocialAuthProvider>
      </StrictMode>,
    )
  })
