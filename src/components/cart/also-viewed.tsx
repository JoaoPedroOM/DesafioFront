import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { nftListQuery } from '@/api/nfts'
import { CarouselDots } from '@/components/nft/carousel-dots'
import { Skeleton } from '@/components/ui/skeleton'
import { formatEth } from '@/lib/format'

const perPage = 5
const maxItems = 15

export function AlsoViewed({ excludeIds }: { excludeIds: string[] }) {
  const { data, isPending } = useQuery(nftListQuery({ tab: 'em-alta', pageSize: 20 }))
  const [page, setPage] = useState(0)
  const nfts = (data?.items ?? []).filter((nft) => !excludeIds.includes(nft.id)).slice(0, maxItems)

  if (!isPending && nfts.length === 0) return null

  const pages = Math.ceil(nfts.length / perPage)
  const current = Math.min(page, Math.max(pages - 1, 0))
  const items = nfts.slice(current * perPage, current * perPage + perPage)

  return (
    <section aria-labelledby="also-viewed-title" className="hidden flex-col gap-8 lg:flex">
      <div className="border-b-[0.3px] border-primary pb-3">
        <h2 id="also-viewed-title" className="text-[17px] leading-4 font-bold text-text-accent">
          Colecionadores também viram
        </h2>
      </div>
      <ul className="flex justify-between">
        {isPending
          ? Array.from({ length: perPage }, (_, index) => (
              <li key={index} className="flex w-54.75 flex-col gap-2">
                <Skeleton className="h-63.75 rounded-none" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </li>
            ))
          : items.map((nft) => (
              <li key={nft.id} className="w-54.75">
                <Link
                  to="/mercado/$nftId"
                  params={{ nftId: nft.id }}
                  className="group flex flex-col gap-2"
                >
                  <div className="flex h-63.75 items-center justify-center bg-surface-card">
                    <img
                      src={nft.image}
                      alt={nft.name}
                      loading="lazy"
                      className="size-53 rounded-[17px] object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-[15px] leading-4 group-hover:text-primary">{nft.name}</h3>
                    <p className="text-base leading-4 font-bold text-text-accent">
                      {formatEth(nft.price)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
      </ul>
      <CarouselDots pages={pages} page={current} onChange={setPage} />
    </section>
  )
}
