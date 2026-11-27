import { DropdownMenu } from 'radix-ui'
import LogoutIcon from '@/assets/icons/logout.svg?react'
import { useLogout } from '@/hooks/use-logout'
import type { User } from '@/types/api'

export function UserAvatar({ user, className }: { user: User; className: string }) {
  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return user.avatarUrl ? (
    <img src={user.avatarUrl} alt="" className={`${className} object-cover`} />
  ) : (
    <span
      aria-hidden
      className={`${className} flex items-center justify-center bg-primary text-sm font-bold text-ink`}
    >
      {initials}
    </span>
  )
}

export function UserMenu({ user }: { user: User }) {
  const logout = useLogout()

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Conta de ${user.name}`}
        className="size-8.75 overflow-hidden rounded-full border-2 border-primary outline-offset-2 hover:border-primary-light"
      >
        <UserAvatar user={user} className="size-full rounded-full" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          className="z-50 flex min-w-56 flex-col gap-3 rounded-md border border-border bg-surface-card p-3 text-foreground shadow-[0_0_20px_#0a060473]"
        >
          <DropdownMenu.Label className="flex flex-col gap-1">
            <span className="text-sm leading-4 font-bold">{user.name}</span>
            <span className="text-xs leading-4 text-text-secondary">{user.email}</span>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="h-px bg-border" />
          <DropdownMenu.Item
            disabled={logout.isPending}
            onSelect={() => logout.mutate()}
            className="flex h-8.75 cursor-pointer items-center justify-center gap-1 rounded-md bg-primary text-base text-ink outline-none data-disabled:opacity-60 data-highlighted:bg-primary-dark"
          >
            <LogoutIcon aria-hidden className="size-5" />
            {logout.isPending ? 'Saindo...' : 'Sair'}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
