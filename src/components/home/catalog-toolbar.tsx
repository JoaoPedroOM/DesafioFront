import { useId } from 'react'
import { Select } from 'radix-ui'
import ChevronDownIcon from '@/assets/icons/chevron-down.svg?react'
import { sortLabels, tabLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'
import { nftSorts, nftTabs, type NftSort, type NftTab } from '@/types/api'

type TabsProps = {
  value: NftTab
  onChange: (tab: NftTab) => void
}

export function CatalogTabs({ value, onChange }: TabsProps) {
  return (
    <div role="group" aria-label="Listagem" className="flex gap-4 lg:gap-5">
      {nftTabs.map((tab) => {
        const active = tab === value
        return (
          <button
            key={tab}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tab)}
            className={cn(
              'relative text-sm leading-4 whitespace-nowrap lg:text-[15px] lg:font-medium',
              active
                ? 'font-bold text-text-accent after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-primary'
                : 'text-foreground hover:text-primary',
            )}
          >
            {tabLabels[tab]}
          </button>
        )
      })}
    </div>
  )
}

type SortProps = {
  value: NftSort
  onChange: (sort: NftSort) => void
}

export function SortSelect({ value, onChange }: SortProps) {
  const labelId = useId()
  return (
    <div className="flex items-center gap-2 text-sm leading-none whitespace-nowrap lg:text-[15px]">
      <span id={labelId}>Ordenar por:</span>
      <Select.Root
        value={value}
        onValueChange={(next) => {
          const sort = nftSorts.find((item) => item === next)
          if (sort) onChange(sort)
        }}
      >
        <Select.Trigger
          aria-labelledby={labelId}
          className="flex h-5 items-center gap-1.5 rounded-sm hover:text-primary"
        >
          <Select.Value />
          <Select.Icon>
            <ChevronDownIcon aria-hidden />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={8}
            align="end"
            className="z-50 min-w-(--radix-select-trigger-width) rounded-md border border-border bg-surface-card p-1 text-foreground shadow-[0_0_20px_#0a060473]"
          >
            <Select.Viewport>
              {nftSorts.map((sort) => (
                <Select.Item
                  key={sort}
                  value={sort}
                  className="cursor-pointer rounded-sm px-3 py-2 text-sm outline-none data-highlighted:bg-surface-raised data-[state=checked]:text-text-accent"
                >
                  <Select.ItemText>{sortLabels[sort]}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}
