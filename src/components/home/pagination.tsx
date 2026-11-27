import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react'
import { cn } from '@/lib/utils'

type PaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

const item = 'flex size-8.75 items-center justify-center rounded-sm text-lg leading-4'

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Paginação" className="flex justify-end">
      <ul className="flex gap-2">
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
          <li key={number}>
            <button
              type="button"
              aria-label={`Página ${number}`}
              aria-current={number === page ? 'page' : undefined}
              onClick={() => onChange(number)}
              className={cn(
                item,
                number === page
                  ? 'bg-primary font-bold text-ink'
                  : 'border border-border hover:border-primary',
              )}
            >
              {number}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            aria-label="Próxima página"
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
            className={cn(item, 'border border-border hover:border-primary disabled:opacity-40')}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </li>
      </ul>
    </nav>
  )
}
