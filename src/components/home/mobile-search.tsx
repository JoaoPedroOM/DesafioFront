import { useQuery } from '@tanstack/react-query'
import { nftListQuery } from '@/api/nfts'
import FilterIcon from '@/assets/icons/filter.svg?react'
import { Sheet } from '@/components/ui/sheet'
import { useCatalogNavigation } from '@/hooks/use-catalog-navigation'
import { toListParams, type CatalogSearch } from '@/lib/catalog-search'
import { SortSelect } from './catalog-toolbar'
import { FiltersPanel } from './filters-panel'
import { SearchBar } from './search-bar'

export function MobileSearch({ search }: { search: CatalogSearch }) {
  const { update, search: setQuery } = useCatalogNavigation()
  const { data } = useQuery(nftListQuery(toListParams(search)))

  return (
    <SearchBar
      value={search.busca}
      onChange={setQuery}
      className="lg:hidden"
      action={
        <Sheet
          title="Filtros"
          trigger={
            <button
              type="button"
              aria-label="Filtros"
              className="flex size-11.25 shrink-0 items-center justify-center rounded-[14px] bg-linear-to-b from-primary/45 to-primary text-ink"
            >
              <FilterIcon aria-hidden />
            </button>
          }
        >
          <SortSelect value={search.ordem ?? 'recentes'} onChange={(ordem) => update({ ordem })} />
          <FiltersPanel search={search} facets={data?.facets} onChange={update} />
        </Sheet>
      }
    />
  )
}
