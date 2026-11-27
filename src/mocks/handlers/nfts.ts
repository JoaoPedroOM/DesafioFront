import { http, HttpResponse } from 'msw'
import {
  categories,
  networks,
  nftSorts,
  nftTabs,
  type ApiError,
  type Category,
  type Highlights,
  type Network,
  type Nft,
  type NftFacets,
  type NftListResponse,
  type NftSort,
  type NftTab,
} from '@/types/api'
import { db } from '../db'
import { getScenario } from '../scenario'

const defaultPageSize = 9
const maxPageSize = 48
const decimals = 18

function toUnits(value: string) {
  const [whole, fraction = ''] = value.split('.')
  return BigInt(whole + fraction.padEnd(decimals, '0').slice(0, decimals))
}

function isDecimal(value: string | null): value is string {
  return value !== null && /^\d+(\.\d+)?$/.test(value)
}

function pickList<T extends string>(raw: string | null, allowed: readonly T[]) {
  if (!raw) return []
  return raw.split(',').filter((value): value is T => allowed.some((item) => item === value))
}

function pickOne<T extends string>(raw: string | null, allowed: readonly T[], fallback: T) {
  return allowed.find((item) => item === raw) ?? fallback
}

function positiveInt(raw: string | null, fallback: number) {
  const value = Number(raw)
  return Number.isInteger(value) && value > 0 ? value : fallback
}

function countBy<T extends string>(keys: readonly T[], nfts: Nft[], pick: (nft: Nft) => T) {
  const counts = Object.fromEntries(keys.map((key) => [key, 0])) as Record<T, number>
  nfts.forEach((nft) => {
    counts[pick(nft)] += 1
  })
  return counts
}

function facetsFor(nfts: Nft[]): NftFacets {
  const prices = nfts.map((nft) => nft.price).sort((a, b) => compare(toUnits(a), toUnits(b)))
  return {
    categories: countBy<Category>(categories, nfts, (nft) => nft.category),
    networks: countBy<Network>(networks, nfts, (nft) => nft.network),
    priceRange: { min: prices[0] ?? '0', max: prices[prices.length - 1] ?? '0' },
  }
}

function compare(a: bigint, b: bigint) {
  if (a === b) return 0
  return a < b ? -1 : 1
}

const newDays = 30
const trendingSales = 60

function inTab(nft: Nft, tab: NftTab, newestAt: number) {
  if (tab === 'novos') return newestAt - Date.parse(nft.listedAt) <= newDays * 86_400_000
  if (tab === 'em-alta') return nft.sales >= trendingSales
  return true
}

function sortNfts(nfts: Nft[], sort: NftSort) {
  if (sort === 'menor-preco')
    return [...nfts].sort((a, b) => compare(toUnits(a.price), toUnits(b.price)))
  if (sort === 'maior-preco')
    return [...nfts].sort((a, b) => compare(toUnits(b.price), toUnits(a.price)))
  return [...nfts].sort((a, b) => b.listedAt.localeCompare(a.listedAt))
}

const relatedLimit = 10
const carouselIds = ['nft-001', 'nft-003', 'nft-007']
const featuredId = 'nft-002'

export const nftHandlers = [
  http.get('/api/highlights', () => {
    const byId = (id: string) => db.nfts.find((nft) => nft.id === id)
    const carousel = carouselIds.map(byId).filter((nft): nft is Nft => nft !== undefined)
    const featured = byId(featuredId)
    if (getScenario() === 'vazio' || !featured) {
      const body: ApiError = { code: 'NOT_FOUND', message: 'Nenhum destaque disponível.' }
      return HttpResponse.json(body, { status: 404 })
    }
    const body: Highlights = { carousel, featured }
    return HttpResponse.json(body)
  }),

  http.get('/api/nfts', ({ request }) => {
    const params = new URL(request.url).searchParams
    const q = params.get('q')?.trim().toLowerCase() ?? ''
    const selectedCategories = pickList(params.get('categories'), categories)
    const selectedNetworks = pickList(params.get('networks'), networks)
    const minPrice = params.get('minPrice')
    const maxPrice = params.get('maxPrice')
    const tab = pickOne(params.get('tab'), nftTabs, 'todos')
    const sort = pickOne(params.get('sort'), nftSorts, 'recentes')
    const pageSize = Math.min(positiveInt(params.get('pageSize'), defaultPageSize), maxPageSize)

    if ((minPrice && !isDecimal(minPrice)) || (maxPrice && !isDecimal(maxPrice))) {
      const body: ApiError = {
        code: 'VALIDATION_ERROR',
        message: 'Faixa de preço inválida.',
        fields: { price: 'Informe valores numéricos em ETH.' },
      }
      return HttpResponse.json(body, { status: 400 })
    }

    const catalog = getScenario() === 'vazio' ? [] : db.nfts
    const newestAt = Math.max(...catalog.map((nft) => Date.parse(nft.listedAt)))

    const filtered = catalog.filter((nft) => {
      if (!inTab(nft, tab, newestAt)) return false
      if (q && !`${nft.name} ${nft.collection} ${nft.creator}`.toLowerCase().includes(q))
        return false
      if (selectedCategories.length && !selectedCategories.includes(nft.category)) return false
      if (selectedNetworks.length && !selectedNetworks.includes(nft.network)) return false
      if (minPrice && toUnits(nft.price) < toUnits(minPrice)) return false
      if (maxPrice && toUnits(nft.price) > toUnits(maxPrice)) return false
      return true
    })

    const sorted = sortNfts(filtered, sort)
    const total = sorted.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const page = Math.min(positiveInt(params.get('page'), 1), totalPages)

    const body: NftListResponse = {
      items: sorted.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total,
      totalPages,
      facets: facetsFor(catalog),
    }
    return HttpResponse.json(body)
  }),

  http.get('/api/nfts/:nftId/related', ({ params }) => {
    const nft = db.nfts.find((item) => item.id === params.nftId)
    if (!nft) {
      const body: ApiError = { code: 'NOT_FOUND', message: 'NFT não encontrado.' }
      return HttpResponse.json(body, { status: 404 })
    }
    const related = db.nfts
      .filter((item) => item.collection === nft.collection && item.id !== nft.id)
      .slice(0, relatedLimit)
    return HttpResponse.json(related)
  }),

  http.get('/api/nfts/:nftId', ({ params }) => {
    const nft = db.nfts.find((item) => item.id === params.nftId)
    if (!nft) {
      const body: ApiError = { code: 'NOT_FOUND', message: 'NFT não encontrado.' }
      return HttpResponse.json(body, { status: 404 })
    }
    return HttpResponse.json(nft)
  }),
]
