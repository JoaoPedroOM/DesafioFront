import type { CSSProperties } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { highlightsQuery } from '@/api/nfts'
import StarIcon from '@/assets/icons/star.svg?react'
import { Skeleton } from '@/components/ui/skeleton'

const sparkles = [
  { top: '6%', left: '8%', x: '-28px', y: '-30px', delay: '0s', size: 'size-5' },
  { top: '4%', left: '52%', x: '4px', y: '-38px', delay: '0.35s', size: 'size-4' },
  { top: '10%', left: '92%', x: '30px', y: '-26px', delay: '0.7s', size: 'size-6' },
  { top: '38%', left: '97%', x: '38px', y: '-6px', delay: '0.2s', size: 'size-4' },
  { top: '64%', left: '95%', x: '34px', y: '18px', delay: '0.9s', size: 'size-5' },
  { top: '92%', left: '84%', x: '22px', y: '34px', delay: '0.5s', size: 'size-4' },
  { top: '95%', left: '40%', x: '-6px', y: '38px', delay: '1.05s', size: 'size-6' },
  { top: '86%', left: '6%', x: '-30px', y: '26px', delay: '0.15s', size: 'size-5' },
  { top: '52%', left: '2%', x: '-38px', y: '2px', delay: '0.6s', size: 'size-4' },
  { top: '24%', left: '3%', x: '-34px', y: '-16px', delay: '1.2s', size: 'size-5' },
]

export function FeaturedBanner() {
  const { data } = useQuery(highlightsQuery())
  const nft = data?.featured

  return (
    <section
      aria-labelledby="featured-title"
      className="group flex h-117.5 flex-col gap-4 bg-linear-to-b from-primary/10 to-primary/3 pt-6 pb-1"
    >
      <div className="flex flex-col gap-4 px-5">
        <h2 id="featured-title" className="text-2xl leading-8 font-bold text-text-accent">
          NFT EM DESTAQUE
        </h2>
        <p className="text-center text-[22px] leading-4 font-bold">OFERTA LIMITADA</p>
      </div>
      {nft ? (
        <div className="relative perspective-[1000px]">
          {sparkles.map((sparkle) => (
            <StarIcon
              key={`${sparkle.top}-${sparkle.left}`}
              aria-hidden
              style={
                {
                  top: sparkle.top,
                  left: sparkle.left,
                  animationDelay: sparkle.delay,
                  '--sparkle-x': sparkle.x,
                  '--sparkle-y': sparkle.y,
                } as CSSProperties
              }
              className={`pointer-events-none absolute z-10 text-amber opacity-0 drop-shadow-[0_0_8px_var(--color-amber)] group-focus-within:animate-sparkle group-hover:animate-sparkle motion-reduce:hidden ${sparkle.size}`}
            />
          ))}
          <Link
            to="/mercado/$nftId"
            params={{ nftId: nft.id }}
            className="relative block overflow-hidden rounded-[22px] transition-[transform,translate,scale,box-shadow] duration-500 ease-out transform-3d group-focus-within:shadow-[0_40px_50px_-20px_#0a0604,0_0_45px_-8px_var(--color-primary)] group-hover:shadow-[0_40px_50px_-20px_#0a0604,0_0_45px_-8px_var(--color-primary)] motion-safe:group-focus-within:-translate-y-2 motion-safe:group-focus-within:scale-[1.04] motion-safe:group-focus-within:rotate-x-8 motion-safe:group-focus-within:-rotate-y-12 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:scale-[1.04] motion-safe:group-hover:rotate-x-8 motion-safe:group-hover:-rotate-y-12"
          >
            <img
              src={nft.image}
              alt={nft.name}
              loading="lazy"
              className="h-92 w-full object-cover"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.6)_50%,transparent_65%)] bg-size-[250%_100%] bg-position-[130%_0] opacity-0 transition-[background-position,opacity] duration-1000 ease-out group-focus-within:bg-position-[-30%_0] group-focus-within:opacity-100 group-hover:bg-position-[-30%_0] group-hover:opacity-100 motion-reduce:hidden"
            />
          </Link>
        </div>
      ) : (
        <Skeleton className="h-92 rounded-[22px]" />
      )}
    </section>
  )
}
