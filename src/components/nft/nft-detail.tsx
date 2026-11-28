import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import CartIcon from '@/assets/icons/cart.svg?react'
import { addCartItem } from '@/api/cart'
import { useCartMutation } from '@/hooks/use-cart'
import { apiError } from '@/lib/api'
import { formatEth } from '@/lib/format'
import type { EditionKind, Nft } from '@/types/api'
import { EditionPicker } from './edition-picker'
import { FavoriteButton } from './favorite-button'
import { Gallery, MobileGallery } from './gallery'
import { NftDescription } from './nft-description'
import { QuantityStepper } from './quantity-stepper'
import { RatingBadge, RatingStars } from './rating'
import { RelatedNfts } from './related-nfts'
import { ShareLinks } from './share-links'

export function NftDetail({ nft }: { nft: Nft }) {
  const [editionKind, setEditionKind] = useState<EditionKind>(() => {
    const available = nft.editions.filter((edition) => edition.available > 0)
    return (available.find((edition) => edition.kind === '1/50') ?? available[0] ?? nft.editions[0])
      .kind
  })
  const [quantity, setQuantity] = useState(1)
  const edition = nft.editions.find((item) => item.kind === editionKind) ?? nft.editions[0]
  const max = edition.available
  const soldOut = nft.editions.every((item) => item.available === 0)
  const navigate = useNavigate()
  const add = useCartMutation(addCartItem)
  const [added, setAdded] = useState(false)
  const cannotBuy = soldOut || max === 0 || add.isPending

  const addToCart = (goToCart: boolean) => {
    setAdded(false)
    add.mutate(
      { nftId: nft.id, edition: editionKind, quantity },
      {
        onSuccess: () => (goToCart ? navigate({ to: '/carrinho' }) : setAdded(true)),
      },
    )
  }

  const cartFeedback = add.isError ? (
    <p role="alert" className="text-[13px] leading-4 text-error">
      {apiError(add.error)?.message ?? 'Não foi possível adicionar ao carrinho. Tente novamente.'}
    </p>
  ) : added ? (
    <p role="status" className="text-[13px] leading-4 text-success">
      Adicionado ao carrinho.
    </p>
  ) : null

  const changeEdition = (kind: EditionKind) => {
    const next = nft.editions.find((item) => item.kind === kind)
    setEditionKind(kind)
    setQuantity((current) => Math.max(1, Math.min(current, next?.available ?? 1)))
    setAdded(false)
  }

  const stock = soldOut ? (
    <p role="status" className="text-[13px] leading-4 text-error">
      Todas as edições deste NFT estão esgotadas.
    </p>
  ) : quantity >= max ? (
    <p role="status" className="text-[13px] leading-4 text-text-secondary">
      Quantidade máxima disponível nesta edição: {max}
    </p>
  ) : null

  const meta = (
    <div className="flex flex-col gap-3 text-[15px] leading-5 text-secondary">
      <p>ID do token: {nft.tokenId}</p>
      <p>Coleção: {nft.collection}</p>
      <p>Atributos: {nft.attributes.join(', ')}</p>
    </div>
  )

  const editionPicker = (size: 'desktop' | 'mobile') => (
    <EditionPicker
      editions={nft.editions}
      value={editionKind}
      onChange={changeEdition}
      size={size}
    />
  )

  const stepper = (size: 'desktop' | 'mobile') => (
    <QuantityStepper value={quantity} max={soldOut ? 1 : max} onChange={setQuantity} size={size} />
  )

  return (
    <>
      <div className="hidden flex-col gap-24 lg:flex">
        <div className="flex flex-col gap-3">
          <nav aria-label="Trilha" className="text-[15px] leading-4 font-bold">
            <Link to="/" className="hover:text-primary">
              Início
            </Link>{' '}
            /{' '}
            <Link to="/" hash="catalogo" className="hover:text-primary">
              Mercado
            </Link>
          </nav>
          <div className="flex gap-8">
            <Gallery name={nft.name} images={nft.gallery} />
            <div className="flex min-h-112 flex-1 flex-col justify-between">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-3">
                  <h1 className="text-[28px] leading-none font-bold">{nft.name}</h1>
                  <div className="flex items-center justify-between">
                    <p className="text-[22px] leading-4 font-bold text-text-accent">
                      {formatEth(nft.price)}
                    </p>
                    <RatingStars rating={nft.rating} reviewCount={nft.reviewCount} />
                  </div>
                </div>
                <hr className="w-143.25 border-t-[0.3px] border-primary" />
              </div>
              <div className="flex w-143.5 flex-col gap-3">
                <h2 className="text-[15px] leading-4 font-bold">Sobre este NFT:</h2>
                <p className="text-sm leading-6 text-text-secondary">{nft.description}</p>
              </div>
              {editionPicker('desktop')}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  {stepper('desktop')}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={cannotBuy}
                      aria-busy={add.isPending}
                      onClick={() => addToCart(true)}
                      className="flex h-10 w-32.5 items-center justify-center rounded-md bg-primary text-sm leading-5 font-bold text-ink hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      COMPRAR
                    </button>
                    <FavoriteButton
                      nftId={nft.id}
                      name={nft.name}
                      className="flex h-10 w-32.5 items-center justify-center gap-2 rounded-md border border-primary text-sm leading-5 font-medium text-text-accent hover:bg-primary/10"
                      iconClassName="size-5"
                    >
                      Favoritar
                    </FavoriteButton>
                  </div>
                </div>
                {stock}
                {cartFeedback}
              </div>
              <div className="flex w-77 flex-col gap-3">
                {meta}
                <ShareLinks name={nft.name} />
              </div>
            </div>
          </div>
        </div>
        <NftDescription nft={nft} />
        <RelatedNfts key={nft.id} nftId={nft.id} />
      </div>

      <div className="flex flex-col lg:hidden">
        <MobileGallery key={nft.id} nftId={nft.id} name={nft.name} images={nft.gallery} />
        <div className="-mx-6 -mt-4 flex flex-col gap-3 rounded-t-[31px] bg-surface-card px-6 pt-8 pb-6">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl leading-4 font-bold">{nft.name}</h1>
            <RatingBadge rating={nft.rating} reviewCount={nft.reviewCount} />
          </div>
          <p className="text-sm leading-6 text-text-secondary">{nft.description}</p>
          {editionPicker('mobile')}
          {meta}
          <div className="mt-2 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] leading-4 font-medium text-text-secondary">
                    Qtd.
                  </span>
                  {stepper('mobile')}
                </div>
                <p className="text-xl leading-4 font-bold text-text-accent">
                  {formatEth(nft.price)}
                </p>
              </div>
              {stock}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={cannotBuy}
                aria-busy={add.isPending}
                onClick={() => addToCart(true)}
                className="flex h-15 w-49 items-center justify-center rounded-[40px] bg-linear-to-r from-primary to-primary/80 text-base leading-5 font-bold text-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                Comprar NFT
              </button>
              <button
                type="button"
                disabled={cannotBuy}
                onClick={() => addToCart(false)}
                aria-label="Adicionar ao carrinho"
                className="flex size-15 items-center justify-center rounded-full border border-border bg-surface-raised text-text-secondary disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CartIcon aria-hidden className="size-5" />
              </button>
            </div>
            {cartFeedback}
          </div>
        </div>
      </div>
    </>
  )
}
