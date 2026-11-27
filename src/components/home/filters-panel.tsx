import { useState, type ReactNode } from 'react'
import { Slider } from 'radix-ui'
import { Skeleton } from '@/components/ui/skeleton'
import {
  selectedCategories,
  selectedNetworks,
  toggleValue,
  type CatalogSearch,
} from '@/lib/catalog-search'
import { formatEthRange } from '@/lib/format'
import { categoryLabels, networkLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import { categories, networks, type NftFacets } from '@/types/api'

type FiltersPanelProps = {
  search: CatalogSearch
  facets?: NftFacets
  onChange: (patch: Partial<CatalogSearch>) => void
}

export function FiltersPanel({ search, facets, onChange }: FiltersPanelProps) {
  const activeCategories = selectedCategories(search)
  const activeNetworks = selectedNetworks(search)

  return (
    <div className="flex flex-col gap-10">
      <FilterGroup title="Coleções">
        <ul className="px-3">
          {categories.map((category) => (
            <FilterOption
              key={category}
              label={categoryLabels[category]}
              count={facets?.categories[category]}
              active={activeCategories.includes(category)}
              boldCount
              onClick={() => onChange({ colecoes: toggleValue(activeCategories, category) })}
            />
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup title="Faixa de preço">
        {facets ? (
          <PriceRange
            key={`${search.precoMin}-${search.precoMax}-${facets.priceRange.min}-${facets.priceRange.max}`}
            bounds={facets.priceRange}
            min={search.precoMin}
            max={search.precoMax}
            onApply={(precoMin, precoMax) => onChange({ precoMin, precoMax })}
          />
        ) : (
          <Skeleton className="ml-3 h-25.25" />
        )}
      </FilterGroup>

      <FilterGroup title="Rede">
        <ul className="pl-3">
          {networks.map((network) => (
            <FilterOption
              key={network}
              label={networkLabels[network]}
              count={facets?.networks[network]}
              active={activeNetworks.includes(network)}
              onClick={() => onChange({ redes: toggleValue(activeNetworks, network) })}
            />
          ))}
        </ul>
      </FilterGroup>
    </div>
  )
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-lg leading-4 font-bold">{title}</legend>
      {children}
    </fieldset>
  )
}

type FilterOptionProps = {
  label: string
  count?: number
  active: boolean
  boldCount?: boolean
  onClick: () => void
}

function FilterOption({ label, count, active, boldCount = false, onClick }: FilterOptionProps) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={cn(
          'flex h-10 w-full items-center justify-between text-[15px] leading-10 hover:text-primary',
          active ? 'text-text-accent' : 'text-text-secondary',
        )}
      >
        <span>{label}</span>
        {count === undefined ? (
          <Skeleton className="h-4 w-9" />
        ) : (
          <span className={cn(boldCount && 'font-bold')}>({count})</span>
        )}
      </button>
    </li>
  )
}

type PriceRangeProps = {
  bounds: { min: string; max: string }
  min?: string
  max?: string
  onApply: (min?: string, max?: string) => void
}

const toCents = (value: string) => Math.round(Number(value) * 100)
const fromCents = (value: number) => (value / 100).toFixed(2)

function PriceRange({ bounds, min, max, onApply }: PriceRangeProps) {
  const lower = toCents(bounds.min)
  const upper = toCents(bounds.max)
  const [range, setRange] = useState([toCents(min ?? bounds.min), toCents(max ?? bounds.max)])

  const apply = () => {
    const [from, to] = range
    onApply(from > lower ? fromCents(from) : undefined, to < upper ? fromCents(to) : undefined)
  }

  return (
    <div className="flex flex-col gap-3 pl-3">
      <Slider.Root
        min={lower}
        max={upper}
        step={1}
        minStepsBetweenThumbs={1}
        value={range}
        onValueChange={setRange}
        className="relative flex h-5.25 touch-none items-center select-none"
      >
        <Slider.Track className="relative h-1 grow rounded-full bg-primary/30">
          <Slider.Range className="absolute h-full rounded-full bg-primary" />
        </Slider.Track>
        {['Preço mínimo', 'Preço máximo'].map((label) => (
          <Slider.Thumb
            key={label}
            aria-label={label}
            className="block size-5.25 rounded-full border-3 border-ink bg-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          />
        ))}
      </Slider.Root>
      <p className="text-[15px] leading-none">
        Preço: {formatEthRange(fromCents(range[0]), fromCents(range[1]))}
      </p>
      <button
        type="button"
        onClick={apply}
        className="h-9 w-fit rounded-md bg-primary px-3 text-base leading-5 font-bold text-ink hover:bg-primary-dark"
      >
        Aplicar
      </button>
    </div>
  )
}
