import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { relatedNftsQuery } from '@/api/nfts'
import { Skeleton } from '@/components/ui/skeleton'
import { formatEth } from '@/lib/format'
import { CarouselDots } from './carousel-dots'

const perPage = 5

export function RelatedNfts({ nftId }: { nftId: string }) {
  const { data, isPending } = useQuery(relatedNftsQuery(nftId))
  const [page, setPage] = useState(0)

  if (!isPending && !data?.length) return null

  const pages = Math.ceil((data?.length ?? 0) / perPage)
  const items = data?.slice(page * perPage, page * perPage + perPage) ?? []

  return (
    <section aria-labelledby="related-title" className="hidden flex-col gap-8 lg:flex">
      <div className="border-b-[0.3px] border-primary pb-3">
        <h2 id="related-title" className="text-[17px] leading-4 font-bold text-text-accent">
          Mais desta coleção
        </h2>
      </div>
      <ul className="flex justify-between">
        {isPending
          ? Array.from({ length: perPage }, (_, index) => (
              <li key={index} className="flex w-54.75 flex-col gap-3">
                <Skeleton className="h-63.75 rounded-none" />
                <Skeleton className="h-4 w-3/4" />
              </li>
            ))
          : items.map((nft) => (
              <li key={nft.id} className="w-54.75">
                <Link
                  to="/mercado/$nftId"
                  params={{ nftId: nft.id }}
                  className="group flex flex-col gap-3"
                >
                  <div className="flex h-63.75 items-center bg-surface-card pt-1 pr-1 pb-2 pl-5">
                    <img
                      src={nft.image}
                      alt={nft.name}
                      loading="lazy"
                      className="size-47.5 shrink-0 rounded-[11px] object-cover"
                    />
                  </div>
                  <div className="flex flex-col">
                    <h3 className="text-[15px] leading-5 group-hover:text-primary">{nft.name}</h3>
                    <p className="text-base leading-4 font-bold text-text-accent">
                      {formatEth(nft.price)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
      </ul>
      <CarouselDots pages={pages} page={page} onChange={setPage} />
    </section>
  )
}
