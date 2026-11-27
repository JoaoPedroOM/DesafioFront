import { createFileRoute } from '@tanstack/react-router'
import { Blog } from '@/components/home/blog'
import { Catalog } from '@/components/home/catalog'
import { MobileSearch } from '@/components/home/mobile-search'
import { Hero } from '@/components/home/hero'
import { Promos } from '@/components/home/promos'
import { Container } from '@/components/layout/container'
import { validateCatalogSearch } from '@/lib/catalog-search'

export const Route = createFileRoute('/')({
  validateSearch: validateCatalogSearch,
  component: HomePage,
})

function HomePage() {
  const search = Route.useSearch()

  return (
    <Container className="flex flex-col gap-4 pt-10 lg:gap-24 lg:pt-8">
      <MobileSearch search={search} />
      <Hero />
      <Catalog search={search} />
      <Promos />
      <Blog />
    </Container>
  )
}
