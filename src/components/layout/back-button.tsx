import { Link, useRouter } from '@tanstack/react-router'
import ChevronLeftIcon from '@/assets/icons/chevron-left.svg?react'

const className =
  'absolute left-0 flex size-8.75 items-center justify-center rounded-full border border-border bg-surface-raised text-secondary'

export function BackButton({ fallback }: { fallback: '/' | '/carrinho' }) {
  const router = useRouter()

  if (router.history.canGoBack()) {
    return (
      <button
        type="button"
        aria-label="Voltar"
        onClick={() => router.history.back()}
        className={className}
      >
        <ChevronLeftIcon aria-hidden />
      </button>
    )
  }
  return (
    <Link to={fallback} aria-label="Voltar" className={className}>
      <ChevronLeftIcon aria-hidden />
    </Link>
  )
}
