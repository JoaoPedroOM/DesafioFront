import { useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import ChevronLeftIcon from '@/assets/icons/chevron-left.svg?react'
import ZoomIcon from '@/assets/icons/zoom.svg?react'
import { cn } from '@/lib/utils'
import { FavoriteButton } from './favorite-button'

type GalleryProps = {
  name: string
  images: string[]
}

type MobileGalleryProps = GalleryProps & { nftId: string }

export function Gallery({ name, images }: GalleryProps) {
  const [index, setIndex] = useState(0)
  const current = images[index]

  return (
    <div className="flex gap-7">
      <ul aria-label="Imagens do NFT" className="flex w-25 shrink-0 flex-col gap-4">
        {images.map((image, item) => (
          <li key={image}>
            <button
              type="button"
              aria-label={`Ver imagem ${item + 1} de ${images.length}`}
              aria-current={item === index}
              onClick={() => setIndex(item)}
              className={cn(
                'block size-25 overflow-hidden rounded-md bg-surface-card outline-offset-2',
                item === index && 'outline-2 outline-primary',
              )}
            >
              <img src={image} alt="" className="size-25 rounded-lg object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <div className="relative size-111 shrink-0 rounded-md bg-surface-card p-4">
        <img
          src={current}
          alt={`${name}, imagem ${index + 1} de ${images.length}`}
          className="size-101 rounded-3xl object-cover"
        />
        <ZoomDialog name={name} image={current} />
      </div>
    </div>
  )
}

function ZoomDialog({ name, image }: { name: string; image: string }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label="Ampliar imagem"
        className="absolute top-6 right-6 flex size-7.5 items-center justify-center rounded-full border border-border bg-surface-raised hover:border-primary"
      >
        <ZoomIcon aria-hidden className="size-4" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/80 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 w-[min(90vw,600px)] -translate-x-1/2 -translate-y-1/2 rounded-md bg-surface-card p-4"
        >
          <Dialog.Title className="sr-only">{name}</Dialog.Title>
          <img src={image} alt={name} className="w-full rounded-3xl object-cover" />
          <Dialog.Close
            aria-label="Fechar"
            className="absolute top-6 right-6 flex size-7.5 items-center justify-center rounded-full border border-border bg-surface-raised hover:border-primary"
          >
            <X aria-hidden className="size-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function MobileGallery({ nftId, name, images }: MobileGalleryProps) {
  const [index, setIndex] = useState(0)
  const router = useRouter()
  const canGoBack = router.history.canGoBack()
  const circle =
    'flex size-8.75 items-center justify-center rounded-full border border-border bg-surface-raised'

  return (
    <div className="-mx-6 -mt-10 bg-linear-to-b from-surface-card to-surface-raised px-7 pt-5.75 pb-8">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between">
          {canGoBack ? (
            <button
              type="button"
              aria-label="Voltar"
              onClick={() => router.history.back()}
              className={cn(circle, 'text-text-secondary')}
            >
              <ChevronLeftIcon aria-hidden />
            </button>
          ) : (
            <Link to="/" aria-label="Voltar" className={cn(circle, 'text-text-secondary')}>
              <ChevronLeftIcon aria-hidden />
            </Link>
          )}
          <FavoriteButton
            nftId={nftId}
            name={name}
            className={cn(circle, 'hover:border-primary')}
            iconClassName="size-4"
          />
        </div>
        <div className="relative mx-auto w-full max-w-105">
          <img
            src={images[index]}
            alt={`${name}, imagem ${index + 1} de ${images.length}`}
            className="aspect-361/356 w-full rounded-3xl object-cover"
          />
          <div className="absolute bottom-12.5 left-1/2 flex -translate-x-1/2 gap-1.75">
            {images.map((image, item) => (
              <button
                key={image}
                type="button"
                aria-label={`Ver imagem ${item + 1} de ${images.length}`}
                aria-current={item === index}
                onClick={() => setIndex(item)}
                className={cn(
                  'h-1.75 rounded-full bg-primary',
                  item === index ? 'w-7' : 'w-1.75 bg-primary/60',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
