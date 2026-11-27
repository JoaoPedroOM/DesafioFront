import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { highlightsQuery } from '@/api/nfts'
import ArrowRightIcon from '@/assets/icons/arrow-right.svg?react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { Nft } from '@/types/api'

export function Hero() {
  const { data } = useQuery(highlightsQuery())
  const [index, setIndex] = useState(0)
  const slides = data?.carousel ?? []
  const current = slides[index]
  const next = slides[(index + 1) % slides.length]

  return (
    <section aria-roledescription="carrossel" aria-label="Destaques">
      <div className="hidden h-112.5 items-center pl-10 lg:flex">
        <div className="flex w-290 items-center justify-between">
          <div className="flex w-150 flex-col gap-11">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-1">
                <div className="flex flex-col gap-2">
                  <p className="text-sm leading-4 font-medium tracking-[0.1em]">
                    Bem-vindo à Kurio
                  </p>
                  <h1 className="text-[43px] leading-17.5 font-bold">
                    SEJA DONO DO FUTURO <br />
                    DA ARTE DIGITAL
                  </h1>
                </div>
                <p className="w-139.25 text-sm leading-6 text-text-secondary">
                  Descubra NFTs selecionados de criadores emergentes e consagrados. Colecione arte
                  digital rara, apoie artistas e tenha uma parte da cultura da internet.
                </p>
              </div>
              <Button asChild className="h-10 w-35 pr-9 pl-7 text-base leading-5 font-bold">
                <a href="#catalogo">EXPLORAR</a>
              </Button>
            </div>
            <Dots
              count={slides.length}
              index={index}
              onSelect={setIndex}
              size="desktop"
              className="self-end"
            />
          </div>
          <SlideImage nft={current} className="size-112.5 rounded-3xl" />
        </div>
      </div>

      <div className="relative h-47.5 overflow-hidden rounded-[30px] bg-linear-to-b from-primary/20 to-primary/10 p-4 lg:hidden">
        <span
          aria-hidden
          className="absolute -top-2.5 left-18.25 size-62 rounded-full bg-linear-to-b from-primary-light/37 to-primary/0"
        />
        <span
          aria-hidden
          className="absolute -top-7.75 -left-20 size-62 rounded-full bg-linear-to-b from-primary-light/43 to-primary/4"
        />
        <div className="relative">
          <div className="flex justify-between gap-2">
            <div className="flex w-47 flex-col">
              <div className="flex flex-col gap-1.5">
                <p className="text-xs leading-4 font-medium">Bem-vindo à Kurio</p>
                <h1 className="w-47.5 text-lg leading-7.25 font-bold">
                  SEJA DONO DA CULTURA DIGITAL
                </h1>
                <p className="text-xs leading-4.5 text-text-secondary">
                  Descubra NFTs selecionados de criadores do mundo todo.
                </p>
              </div>
              <a
                href="#catalogo"
                className="flex w-fit items-center gap-2 text-xs leading-3.5 font-bold text-text-accent"
              >
                EXPLORAR
                <ArrowRightIcon aria-hidden className="size-4" />
              </a>
            </div>
            <div className="relative h-36.5 w-34.5 shrink-0">
              <SlideImage nft={current} className="absolute top-0 left-0 size-34.5 rounded-2xl" />
              <SlideImage
                nft={next}
                decorative
                className="absolute top-22 left-3.5 size-14.5 rounded-2xl"
              />
            </div>
          </div>
        </div>
        <Dots
          count={slides.length}
          index={index}
          onSelect={setIndex}
          size="mobile"
          className="absolute bottom-2.5 left-1/2 -translate-x-1/2"
        />
      </div>
    </section>
  )
}

type SlideImageProps = {
  nft?: Nft
  decorative?: boolean
  className: string
}

function SlideImage({ nft, decorative = false, className }: SlideImageProps) {
  if (!nft) return <Skeleton className={className} />

  if (decorative) {
    return <img src={nft.image} alt="" className={cn('object-cover', className)} />
  }

  return (
    <Link
      to="/mercado/$nftId"
      params={{ nftId: nft.id }}
      className={cn('overflow-hidden', className)}
    >
      <img src={nft.image} alt={nft.name} className="size-full object-cover" />
    </Link>
  )
}

type DotsProps = {
  count: number
  index: number
  onSelect: (index: number) => void
  size: 'desktop' | 'mobile'
  className?: string
}

function Dots({ count, index, onSelect, size, className }: DotsProps) {
  const total = count || 3
  return (
    <div className={cn('flex', size === 'desktop' ? 'gap-2' : 'gap-1.5', className)}>
      {Array.from({ length: total }, (_, item) => (
        <button
          key={item}
          type="button"
          disabled={count === 0}
          aria-label={`Destaque ${item + 1} de ${total}`}
          aria-current={item === index}
          onClick={() => onSelect(item)}
          className={cn(
            'rounded-full',
            size === 'desktop' ? 'size-2' : 'size-1.75',
            item === index ? 'bg-primary' : 'bg-primary/40',
          )}
        />
      ))}
    </div>
  )
}
