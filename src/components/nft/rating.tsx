import StarIcon from '@/assets/icons/star.svg?react'
import { cn } from '@/lib/utils'

type RatingProps = {
  rating: number
  reviewCount: number
}

export function RatingStars({ rating, reviewCount }: RatingProps) {
  const filled = Math.round(rating)
  return (
    <p className="flex items-center gap-1 text-[15px] leading-none">
      <span className="sr-only">Nota {rating} de 5.</span>
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          aria-hidden
          className={cn('size-3.75', index < filled ? 'text-primary' : 'text-primary/30')}
        />
      ))}
      <span className="ml-1">{reviewCount} avaliações de colecionadores</span>
    </p>
  )
}

export function RatingBadge({ rating, reviewCount }: RatingProps) {
  return (
    <p className="flex h-6.75 items-center gap-1 rounded-full border border-primary px-1.5 text-sm leading-4">
      <StarIcon aria-hidden className="size-3.5 text-primary" />
      <span className="font-medium">{rating.toFixed(1)}</span>
      <span className="text-text-secondary">
        ({reviewCount})<span className="sr-only"> avaliações</span>
      </span>
    </p>
  )
}
