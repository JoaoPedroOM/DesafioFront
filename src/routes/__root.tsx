import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Link, Outlet, useLocation } from '@tanstack/react-router'
import { GlobalAuthDialog } from '@/components/auth/global-auth-dialog'
import { Container } from '@/components/layout/container'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { MobileTabBar } from '@/components/layout/mobile-tab-bar'
import { hasTabBar } from '@/components/layout/tab-bar-routes'
import { Button } from '@/components/ui/button'
import { useRealtime } from '@/hooks/use-realtime'
import { useSessionWatcher } from '@/hooks/use-session-watcher'
import { cn } from '@/lib/utils'

type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  useSessionWatcher()
  useRealtime()
  const pathname = useLocation({ select: (location) => location.pathname })

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main
        id="conteudo"
        tabIndex={-1}
        className={cn('flex-1 outline-none lg:pb-24', hasTabBar(pathname) && 'pb-31.5')}
      >
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
      <GlobalAuthDialog />
    </div>
  )
}

function NotFound() {
  return (
    <Container className="flex flex-col items-start gap-6 py-12">
      <h1 className="text-[28px] font-bold">Página não encontrada</h1>
      <Button asChild>
        <Link to="/">Voltar ao início</Link>
      </Button>
    </Container>
  )
}
