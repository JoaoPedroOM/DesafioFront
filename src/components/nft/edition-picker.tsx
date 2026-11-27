import { cn } from '@/lib/utils'
import type { Edition, EditionKind } from '@/types/api'

const editionLabels: Record<EditionKind, string> = {
  '1/1': '1/1',
  '1/10': '1/10',
  '1/50': '1/50',
  aberta: 'ABERTA',
}

type EditionPickerProps = {
  editions: Edition[]
  value: EditionKind
  onChange: (kind: EditionKind) => void
  size: 'desktop' | 'mobile'
}

export function EditionPicker({ editions, value, onChange, size }: EditionPickerProps) {
  const desktop = size === 'desktop'
  return (
    <fieldset className={cn('flex flex-col', desktop ? 'gap-3' : 'gap-2')}>
      <legend className={cn('text-[15px] leading-4 font-bold', desktop ? 'mb-3' : 'mb-2')}>
        Edição:
      </legend>
      <div className={cn('flex', desktop ? 'gap-1.5' : 'gap-3')}>
        {editions.map((edition) => {
          const selected = edition.kind === value
          const soldOut = edition.available === 0
          return (
            <button
              key={edition.kind}
              type="button"
              aria-pressed={selected}
              disabled={soldOut}
              onClick={() => onChange(edition.kind)}
              className={cn(
                'flex h-7 items-center justify-center rounded-[50%] border px-1.5 text-sm leading-4 disabled:cursor-not-allowed disabled:line-through disabled:opacity-50',
                desktop ? 'min-w-9' : 'min-w-10.5',
                selected
                  ? 'border-primary font-medium text-text-accent'
                  : 'border-border text-text-secondary hover:border-primary',
              )}
            >
              {editionLabels[edition.kind]}
              {soldOut && <span className="sr-only"> (esgotada)</span>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
