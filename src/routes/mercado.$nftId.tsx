import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { nftDetailQuery } from '@/api/nfts'
import { Container } from '@/components/layout/container'
import { NftDetail } from '@/components/nft/nft-detail'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { isNotFound } from '@/lib/api'

export const Route = createFileRoute('/mercado/$nftId')({
  component: NftDetailPage,
})

function NftDetailPage() {
  const { nftId } = Route.useParams()
  const { data, isPending, isError, error, refetch } = useQuery(nftDetailQuery(nftId))

  return (
    <Container className="pt-10 lg:pt-8">
      {isPending ? (
        <DetailSkeleton />
      ) : isError ? (
        isNotFound(error) ? (
          <Message title="NFT não encontrado">
            <p className="text-text-secondary">
              O NFT que você procura não existe ou foi removido do catálogo.
            </p>
            <Button asChild>
              <Link to="/" hash="catalogo">
                Voltar ao catálogo
              </Link>
            </Button>
          </Message>
        ) : (
          <Message title="Não foi possível carregar o NFT">
            <Button onClick={() => refetch()}>Tentar novamente</Button>
          </Message>
        )
      ) : (
        <NftDetail key={data.id} nft={data} />
      )}
    </Container>
  )
}

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 py-12">
      <h1 className="text-[28px] leading-none font-bold">{title}</h1>
      {children}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando NFT">
      <div className="hidden flex-col gap-24 lg:flex">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-40" />
          <div className="flex gap-8">
            <div className="flex gap-7">
              <div className="flex flex-col gap-4">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="size-25" />
                ))}
              </div>
              <Skeleton className="size-111" />
            </div>
            <div className="flex flex-1 flex-col gap-6">
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-5 w-1/4" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-14 w-52" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-20 w-77" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-7 w-120" />
          <Skeleton className="h-60 w-full" />
        </div>
        <div className="flex flex-col gap-8">
          <Skeleton className="h-7 w-60" />
          <div className="flex justify-between">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex w-54.75 flex-col gap-3">
                <Skeleton className="h-63.75 rounded-none" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4 lg:hidden">
        <Skeleton className="aspect-361/356 w-full rounded-3xl" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  )
}
