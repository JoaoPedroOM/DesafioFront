import { cn } from '@/lib/utils'

type CarouselDotsProps = {
  pages: number
  page: number
  onChange: (page: number) => void
}

export function CarouselDots({ pages, page, onChange }: CarouselDotsProps) {
  if (pages < 2) return null

  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: pages }, (_, item) => (
        <button
          key={item}
          type="button"
          aria-label={`Página ${item + 1} de ${pages}`}
          aria-current={item === page}
          onClick={() => onChange(item)}
          className={cn(
            'size-3 rounded-full border-[1.3px] border-primary',
            item === page && 'bg-primary',
          )}
        />
      ))}
    </div>
  )
}
