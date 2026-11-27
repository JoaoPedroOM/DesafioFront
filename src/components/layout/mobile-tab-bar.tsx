import type { ReactNode } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import CartIcon from '@/assets/icons/cart.svg?react'
import HeartIcon from '@/assets/icons/heart.svg?react'
import HomeIcon from '@/assets/icons/home.svg?react'
import ScanIcon from '@/assets/icons/scan.svg?react'
import TabBarNotch from '@/assets/icons/tab-bar-notch.svg?react'
import UserIcon from '@/assets/icons/user.svg?react'
import { cn } from '@/lib/utils'

const routesWithTabBar = ['/', '/perfil', '/carteiras', '/pedidos']

export function MobileTabBar() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const visible = routesWithTabBar.some((route) =>
    route === '/' ? pathname === '/' : pathname.startsWith(route),
  )

  if (!visible) return null

  return (
    <nav
      aria-label="Navegação inferior"
      className="fixed inset-x-0 bottom-0 z-40 h-31.5 lg:hidden"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 flex h-23.75 drop-shadow-[0_-10px_30px_#0a060473]"
      >
        <div className="flex-1 rounded-tl-[29px] bg-surface-card" />
        <TabBarNotch className="-mx-px shrink-0 text-surface-card" />
        <div className="flex-1 rounded-tr-[29px] bg-surface-card" />
      </div>

      <div className="absolute inset-x-0 bottom-0 flex h-23.75 items-start pt-10.25 text-text-secondary">
        <div className="flex flex-1 justify-between pr-0.75 pl-9.5">
          <TabLink to="/" label="Início" active={pathname === '/'}>
            <HomeIcon aria-hidden />
          </TabLink>
          <span aria-disabled="true" className="flex">
            <HeartIcon aria-hidden />
            <span className="sr-only">Favoritos</span>
          </span>
        </div>

        <div className="w-38 shrink-0" />

        <div className="flex flex-1 justify-between pr-10.75 pl-2.5">
          <TabLink to="/carrinho" label="Carrinho">
            <CartIcon aria-hidden />
          </TabLink>
          <TabLink to="/perfil" label="Perfil" active={pathname.startsWith('/perfil')}>
            <UserIcon aria-hidden />
          </TabLink>
        </div>
      </div>

      <span
        aria-disabled="true"
        className="absolute top-0 left-1/2 flex size-16.25 translate-x-[calc(-50%+0.5px)] items-center justify-center rounded-full bg-linear-to-b from-primary/48 to-primary/96 text-foreground"
      >
        <ScanIcon aria-hidden />
      </span>
    </nav>
  )
}

type TabLinkProps = {
  to: '/' | '/carrinho' | '/perfil'
  label: string
  active?: boolean
  children: ReactNode
}

function TabLink({ to, label, active = false, children }: TabLinkProps) {
  return (
    <Link to={to} aria-label={label} className={cn('flex', active && 'text-text-accent')}>
      {children}
    </Link>
  )
}
