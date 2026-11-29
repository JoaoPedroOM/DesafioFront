import { Link } from '@tanstack/react-router'
import { FavoriteButton } from '@/components/nft/favorite-button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatEth } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Nft } from '@/types/api'

const imageBox =
  'relative flex h-50 justify-center rounded-[20px] bg-linear-to-b from-surface-card to-surface-raised px-1 pt-3 lg:h-75 lg:items-center lg:rounded-none lg:bg-none lg:bg-surface-card lg:p-0'

export function NftCard({ nft, priority = false }: { nft: Nft; priority?: boolean }) {
  return (
    <div className="relative">
      <Link
        to="/mercado/$nftId"
        params={{ nftId: nft.id }}
        className="group flex flex-col gap-2 lg:gap-3"
      >
        <div className={imageBox}>
          <img
            src={nft.image}
            alt={nft.name}
            loading={priority ? 'eager' : 'lazy'}
            className="aspect-square h-42 rounded-2xl object-cover lg:h-62.5 lg:rounded-[15px]"
          />
          {nft.attributes.includes('Raro') && (
            <span className="absolute top-4 left-0 flex h-8 w-17 items-center bg-primary pl-2 text-[13px] leading-4 font-medium text-ink lg:hidden">
              RARO
            </span>
          )}
        </div>
        <div className="flex flex-col pl-2 lg:gap-3 lg:pl-0">
          <h3 className="text-[15px] leading-5 group-hover:text-primary lg:text-base lg:leading-4">
            {nft.name}
          </h3>
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-base leading-4 whitespace-nowrap lg:text-lg">
            <span className="font-bold text-text-accent">{formatEth(nft.price)}</span>
            {nft.previousPrice && (
              <span className="text-secondary">
                <span className="sr-only">Preço anterior: </span>
                {formatEth(nft.previousPrice)}
              </span>
            )}
          </p>
        </div>
      </Link>
      <div
        className={cn(imageBox, 'pointer-events-none absolute inset-x-0 top-0 bg-none lg:hidden')}
      >
        <div className="relative aspect-square h-42 min-w-0">
          <FavoriteButton
            nftId={nft.id}
            name={nft.name}
            className="pointer-events-auto absolute top-0 right-2 flex size-7 items-center justify-center rounded-full border border-border bg-surface-raised hover:border-primary"
            iconClassName="size-3.75"
          />
        </div>
      </div>
    </div>
  )
}

export function NftCardSkeleton() {
  return (
    <div className="flex flex-col gap-2 lg:gap-3">
      <Skeleton className="h-50 rounded-[20px] lg:h-75 lg:rounded-none" />
      <div className="flex flex-col gap-1 pl-2 lg:gap-3 lg:pl-0">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  )
}
