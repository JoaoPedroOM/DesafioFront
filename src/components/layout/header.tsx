import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation } from '@tanstack/react-router'
import { Search, ShoppingCart } from 'lucide-react'
import LogoutIcon from '@/assets/icons/logout.svg?react'
import { sessionQuery } from '@/api/auth'
import { cartQuery } from '@/api/cart'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { openAuthDialog } from '@/lib/auth-dialog'
import { cn } from '@/lib/utils'
import { Container } from './container'
import { UserMenu } from './user-menu'

const routesWithoutDivider = ['/mercado', '/carrinho', '/pagamento', '/pedidos']

export function Header() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const session = useQuery(sessionQuery())
  const cartCount = useQuery({ ...cartQuery(), select: (cart) => cart.items.length }).data ?? 0
  const showDivider = !routesWithoutDivider.some((route) => pathname.startsWith(route))

  return (
    <header className="hidden pt-6 lg:block">
      <Container>
        <div
          className={cn(
            'flex h-11.25 items-start justify-between',
            showDivider && 'border-b border-primary/30',
          )}
        >
          <Link to="/" className="flex h-8.5 w-40 items-center text-sm font-bold tracking-widest">
            KURIO
          </Link>

          <nav aria-label="Principal" className="flex h-full gap-10">
            <NavItem active={pathname === '/'}>
              <Link to="/" activeOptions={{ exact: true, includeHash: true }}>
                Início
              </Link>
            </NavItem>
            <NavItem active={pathname.startsWith('/mercado')}>
              <Link to="/" hash="catalogo" activeOptions={{ includeHash: true }}>
                Mercado
              </Link>
            </NavItem>
            <NavItem>
              <span aria-disabled="true">Criadores</span>
            </NavItem>
            <NavItem>
              <span aria-disabled="true">Aprenda</span>
            </NavItem>
          </nav>

          <div className="flex items-center gap-7">
            <Link to="/" hash="catalogo" aria-label="Buscar no catálogo">
              <Search className="size-5" aria-hidden />
            </Link>
            <Link
              to="/carrinho"
              aria-label={
                cartCount > 0
                  ? `Carrinho, ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`
                  : 'Carrinho'
              }
              className="relative flex h-6 w-7.75 items-center"
            >
              <ShoppingCart className="size-6" aria-hidden />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-ink outline-2 outline-ink">
                  {cartCount}
                </span>
              )}
            </Link>
            {session.data ? (
              <UserMenu user={session.data.user} />
            ) : session.isPending ? (
              <Skeleton className="size-8.75 rounded-full" />
            ) : (
              <Button className="h-8.75 w-25 gap-1 text-base" onClick={() => openAuthDialog()}>
                <LogoutIcon className="size-5" aria-hidden />
                Entrar
              </Button>
            )}
          </div>
        </div>
      </Container>
    </header>
  )
}

type NavItemProps = {
  active?: boolean
  children: ReactNode
}

function NavItem({ active = false, children }: NavItemProps) {
  return (
    <div
      className={cn(
        'relative text-base leading-none',
        active ? 'font-bold text-text-accent' : 'text-foreground',
        active && 'after:absolute after:inset-x-0 after:-bottom-px after:h-0.75 after:bg-primary',
      )}
    >
      {children}
    </div>
  )
}
