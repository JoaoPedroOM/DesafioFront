import { useQuery } from '@tanstack/react-query'
import { nftListQuery } from '@/api/nfts'
import { Button } from '@/components/ui/button'
import { useCatalogNavigation } from '@/hooks/use-catalog-navigation'
import { catalogPageSize, toListParams, type CatalogSearch } from '@/lib/catalog-search'
import { cn } from '@/lib/utils'
import { CatalogTabs, SortSelect } from './catalog-toolbar'
import { FeaturedBanner } from './featured-banner'
import { FiltersPanel } from './filters-panel'
import { NftCard, NftCardSkeleton } from './nft-card'
import { Pagination } from './pagination'
import { SearchBar } from './search-bar'

export function Catalog({ search }: { search: CatalogSearch }) {
  const { update, search: setQuery } = useCatalogNavigation()
  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery(
    nftListQuery(toListParams(search)),
  )

  const changePage = (pagina: number) => {
    update({ pagina: pagina > 1 ? pagina : undefined })
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-titulo"
      className="scroll-mt-6 lg:flex lg:gap-12"
    >
      <h2 id="catalogo-titulo" className="sr-only">
        Catálogo
      </h2>
      <aside aria-label="Filtros" className="hidden w-77.5 shrink-0 flex-col gap-6 lg:flex">
        <div className="bg-surface-card p-5">
          <FiltersPanel search={search} facets={data?.facets} onChange={update} />
        </div>
        <FeaturedBanner />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-6 lg:gap-22">
        <div className="flex flex-col gap-4 lg:gap-8">
          <SearchBar value={search.busca} onChange={setQuery} className="hidden lg:flex" />
          <div className="flex items-center justify-between">
            <CatalogTabs value={search.aba ?? 'todos'} onChange={(aba) => update({ aba })} />
            <div className="hidden lg:block">
              <SortSelect
                value={search.ordem ?? 'recentes'}
                onChange={(ordem) => update({ ordem })}
              />
            </div>
          </div>

          <p aria-live="polite" className="sr-only">
            {data && !isPlaceholderData ? `${data.total} NFTs encontrados` : ''}
          </p>

          {isError && !data ? (
            <div role="alert" className="flex flex-col items-start gap-4 py-12">
              <p className="text-text-secondary">Não foi possível carregar os NFTs.</p>
              <Button onClick={() => refetch()}>Tentar novamente</Button>
            </div>
          ) : data && data.items.length === 0 ? (
            <div className="flex flex-col items-start gap-4 py-12">
              <p className="text-text-secondary">
                Nenhum NFT encontrado para os filtros selecionados.
              </p>
              <Button
                variant="outline"
                onClick={() =>
                  update({
                    busca: undefined,
                    colecoes: undefined,
                    redes: undefined,
                    precoMin: undefined,
                    precoMax: undefined,
                    aba: undefined,
                  })
                }
              >
                Limpar filtros
              </Button>
            </div>
          ) : (
            <ul
              aria-busy={isPending || isPlaceholderData}
              className={cn(
                'grid grid-cols-2 gap-x-4 gap-y-6 transition-opacity md:grid-cols-3 lg:grid-cols-[repeat(3,258px)] lg:justify-between lg:gap-y-18',
                isPlaceholderData && 'opacity-60',
              )}
            >
              {isPending
                ? Array.from({ length: catalogPageSize }, (_, index) => (
                    <li key={index}>
                      <NftCardSkeleton />
                    </li>
                  ))
                : data?.items.map((nft, index) => (
                    <li key={nft.id}>
                      <NftCard nft={nft} priority={index < 3} />
                    </li>
                  ))}
            </ul>
          )}
        </div>

        {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={changePage} />}
      </div>
    </section>
  )
}
