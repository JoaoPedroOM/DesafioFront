import { useState, type ReactNode } from 'react'
import { useLocation } from '@tanstack/react-router'
import HeartOutlineIcon from '@/assets/icons/heart-outline.svg?react'
import HeartIcon from '@/assets/icons/heart.svg?react'
import { AuthDialog, type AuthMode } from '@/components/auth/auth-layout'
import { useFavorite } from '@/hooks/use-favorite'
import { cn } from '@/lib/utils'

type FavoriteButtonProps = {
  nftId: string
  name: string
  className: string
  iconClassName: string
  children?: ReactNode
}

export function FavoriteButton({
  nftId,
  name,
  className,
  iconClassName,
  children,
}: FavoriteButtonProps) {
  const { isFavorite, signedIn, toggle, failed } = useFavorite(nftId)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const href = useLocation({ select: (location) => location.href })
  const closeAuth = () => setAuthMode(null)
  const Icon = isFavorite ? HeartIcon : HeartOutlineIcon

  return (
    <>
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={children ? undefined : `Favoritar ${name}`}
        onClick={() => (signedIn ? toggle() : setAuthMode('login'))}
        className={className}
      >
        <Icon aria-hidden className={cn('text-primary', iconClassName)} />
        {children}
      </button>
      {failed && (
        <span role="alert" className="sr-only">
          Não foi possível atualizar seus favoritos. Tente novamente.
        </span>
      )}
      {authMode && (
        <AuthDialog
          mode={authMode}
          search={{ redirect: href }}
          onClose={closeAuth}
          onModeChange={setAuthMode}
          onDone={closeAuth}
        />
      )}
    </>
  )
}
