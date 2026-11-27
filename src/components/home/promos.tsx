import { Link } from '@tanstack/react-router'
import ArrowRightIcon from '@/assets/icons/arrow-right.svg?react'
import type { CatalogSearch } from '@/lib/catalog-search'

const promos: {
  title: string
  description: string
  image: string
  search: CatalogSearch
  titleWidth: string
}[] = [
  {
    title: 'Lançamentos gênesis de edição limitada',
    description: 'Colecione edições escassas diretamente dos criadores antes da revelação pública.',
    image: '/images/nfts/emerald-ape.webp',
    search: { aba: 'novos' },
    titleWidth: 'w-51.5',
  },
  {
    title: 'Arte digital selecionada e muito mais',
    description:
      'Explore novos artistas, coleções verificadas e obras digitais que definem a cultura.',
    image: '/images/nfts/neon-vessel.webp',
    search: { colecoes: 'arte-digital' },
    titleWidth: 'w-65',
  },
]

export function Promos() {
  return (
    <section aria-label="Promoções" className="hidden justify-between lg:flex">
      {promos.map((promo) => (
        <article
          key={promo.title}
          className="relative h-62.5 w-146.5 overflow-hidden rounded-lg bg-surface-card"
        >
          <img
            src={promo.image}
            alt=""
            loading="lazy"
            className="absolute top-0 -left-1.25 h-62.5 w-73 rounded-[18px] object-cover"
          />
          <span
            aria-hidden
            className="absolute top-33.5 -left-49.75 size-64 rounded-full border border-primary"
          />
          <span
            aria-hidden
            className="absolute top-35.5 -left-47.75 size-64 rounded-full border-2 border-primary"
          />
          <div className="absolute top-9.25 right-7.5 flex flex-col items-end text-right">
            <h2 className={`${promo.titleWidth} text-lg leading-6 font-bold`}>{promo.title}</h2>
            <p className="mt-2.25 w-65.75 text-sm leading-6 text-text-secondary">
              {promo.description}
            </p>
          </div>
          <Link
            to="/"
            hash="catalogo"
            search={promo.search}
            className="absolute top-41 right-7.5 flex h-10 w-35 items-center justify-between rounded-md bg-primary px-6.5 text-sm leading-5 font-medium text-ink hover:bg-primary-dark"
          >
            Explorar
            <ArrowRightIcon aria-hidden />
          </Link>
        </article>
      ))}
    </section>
  )
}
