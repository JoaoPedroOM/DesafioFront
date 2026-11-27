import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router'
import { Container } from '@/components/layout/container'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { MobileTabBar } from '@/components/layout/mobile-tab-bar'
import { Button } from '@/components/ui/button'

type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pb-31.5 lg:pb-24">
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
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
