import { clearCartNotices, useCartNotices } from '@/lib/cart-notices'
import { cn } from '@/lib/utils'

export function CartNotices({ className }: { className?: string }) {
  const notices = useCartNotices()

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(notices.length === 0 && 'sr-only', className)}
    >
      {notices.length > 0 && (
        <div className="flex items-start justify-between gap-4 rounded-md border border-primary bg-surface-card px-4 py-3">
          <ul className="flex flex-col gap-1 text-sm leading-5 text-text-accent">
            {notices.map((notice) => (
              <li key={notice.nftId}>{notice.message}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={clearCartNotices}
            className="shrink-0 text-sm leading-5 font-bold text-foreground hover:text-primary"
          >
            Entendi
          </button>
        </div>
      )}
    </div>
  )
}
