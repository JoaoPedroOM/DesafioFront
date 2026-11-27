import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { highlightsQuery } from '@/api/nfts'
import { Skeleton } from '@/components/ui/skeleton'

export function FeaturedBanner() {
  const { data } = useQuery(highlightsQuery())
  const nft = data?.featured

  return (
    <section
      aria-labelledby="featured-title"
      className="flex h-117.5 flex-col gap-4 bg-linear-to-b from-primary/10 to-primary/3 pt-6 pb-1"
    >
      <div className="flex flex-col gap-4 px-5">
        <h2 id="featured-title" className="text-2xl leading-8 font-bold text-text-accent">
          NFT EM DESTAQUE
        </h2>
        <p className="text-center text-[22px] leading-4 font-bold">OFERTA LIMITADA</p>
      </div>
      {nft ? (
        <Link to="/mercado/$nftId" params={{ nftId: nft.id }} className="block">
          <img
            src={nft.image}
            alt={nft.name}
            loading="lazy"
            className="h-92 w-full rounded-[22px] object-cover"
          />
        </Link>
      ) : (
        <Skeleton className="h-92 rounded-[22px]" />
      )}
    </section>
  )
}
