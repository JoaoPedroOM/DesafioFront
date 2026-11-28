import type { ReactNode } from 'react'
import HeartOutlineIcon from '@/assets/icons/heart-outline.svg?react'
import HeartIcon from '@/assets/icons/heart.svg?react'
import { useFavorite } from '@/hooks/use-favorite'
import { openAuthDialog } from '@/lib/auth-dialog'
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
  const Icon = isFavorite ? HeartIcon : HeartOutlineIcon

  return (
    <>
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={children ? undefined : `Favoritar ${name}`}
        onClick={() => (signedIn ? toggle() : openAuthDialog())}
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
    </>
  )
}
