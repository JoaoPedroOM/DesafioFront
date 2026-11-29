import type { ComponentType, ReactNode, SVGProps } from 'react'
import { Link } from '@tanstack/react-router'
import ActivityIcon from '@/assets/icons/activity.svg?react'
import BagIcon from '@/assets/icons/bag.svg?react'
import DangerIcon from '@/assets/icons/danger.svg?react'
import DownloadIcon from '@/assets/icons/download.svg?react'
import HeartMenuIcon from '@/assets/icons/heart-menu.svg?react'
import LocationIcon from '@/assets/icons/location.svg?react'
import LogoutIcon from '@/assets/icons/logout.svg?react'
import UserMenuIcon from '@/assets/icons/user-menu.svg?react'
import { Container } from '@/components/layout/container'
import { useLogout } from '@/hooks/use-logout'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

type MenuItem = {
  label: string
  icon: Icon
  to?: '/perfil' | '/carteiras'
}

const menu: MenuItem[] = [
  { label: 'Dados do perfil', icon: UserMenuIcon, to: '/perfil' },
  { label: 'Carteiras', icon: LocationIcon, to: '/carteiras' },
  { label: 'Atividade', icon: BagIcon },
  { label: 'Lista de interesse', icon: HeartMenuIcon },
  { label: 'Ofertas', icon: ActivityIcon },
  { label: 'Arquivos baixados', icon: DownloadIcon },
  { label: 'Suporte', icon: DangerIcon },
]

export function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Container className="flex flex-col gap-8 pt-8 lg:flex-row lg:items-start lg:gap-7 lg:pt-10">
      <AccountMenu />
      <div className="min-w-0 flex-1">{children}</div>
    </Container>
  )
}

function AccountMenu() {
  const logout = useLogout()

  return (
    <nav
      aria-label="Meu perfil"
      className="flex w-full shrink-0 flex-col bg-surface-card py-2 lg:w-77.5"
    >
      <p className="p-2.5 text-lg leading-4 font-bold">Meu perfil</p>
      <ul className="flex flex-col">
        {menu.map(({ label, icon: ItemIcon, to }) => (
          <li key={label}>
            {to ? (
              <Link
                to={to}
                className="flex h-11.25 items-center gap-3 px-4 text-[15px] leading-11.25 text-text-accent hover:text-primary data-[status=active]:border-l-6 data-[status=active]:border-primary data-[status=active]:pl-2.5"
              >
                <ItemIcon aria-hidden className="size-4.5 shrink-0" />
                {label}
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="flex h-11.25 items-center gap-3 px-4 text-[15px] leading-11.25 text-text-accent"
              >
                <ItemIcon aria-hidden className="size-4.5 shrink-0" />
                {label}
              </span>
            )}
          </li>
        ))}
      </ul>
      <hr className="border-t-[0.3px] border-primary" />
      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
        className="flex h-10 items-center gap-2 px-4 text-[15px] leading-[15px] font-bold text-text-accent hover:text-primary disabled:opacity-60"
      >
        <LogoutIcon aria-hidden className="size-4.5 shrink-0" />
        {logout.isPending ? 'Saindo...' : 'Sair'}
      </button>
    </nav>
  )
}
