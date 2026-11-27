import { useEffect, useState, type ReactNode } from 'react'
import SearchIcon from '@/assets/icons/search.svg?react'
import { cn } from '@/lib/utils'

type SearchBarProps = {
  value?: string
  onChange: (value?: string) => void
  action?: ReactNode
  className?: string
}

export function SearchBar({ value = '', onChange, action, className }: SearchBarProps) {
  const [draft, setDraft] = useState(value)
  const [synced, setSynced] = useState(value)

  if (value !== synced) {
    setSynced(value)
    setDraft(value)
  }

  useEffect(() => {
    if (draft.trim() === value) return
    const timer = setTimeout(() => onChange(draft.trim() || undefined), 300)
    return () => clearTimeout(timer)
  }, [draft, value, onChange])

  return (
    <div role="search" className={cn('flex gap-2', className)}>
      <label className="flex h-11.25 flex-1 items-center gap-2 rounded-[10px] bg-surface-card px-3 focus-within:outline-2 focus-within:outline-primary/50">
        <SearchIcon aria-hidden className="shrink-0 text-secondary" />
        <span className="sr-only">Buscar NFTs</span>
        <input
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Explorar coleções"
          className="min-w-0 flex-1 bg-transparent text-sm leading-4 font-bold outline-none placeholder:text-secondary"
        />
      </label>
      {action}
    </div>
  )
}
