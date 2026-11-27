import {
  categories,
  networks,
  nftSorts,
  nftTabs,
  type Category,
  type Network,
  type NftListParams,
  type NftSort,
  type NftTab,
} from '@/types/api'

export type CatalogSearch = {
  busca?: string
  colecoes?: string
  redes?: string
  precoMin?: string
  precoMax?: string
  aba?: NftTab
  ordem?: NftSort
  pagina?: number
}

export const catalogPageSize = 9

function text(value: unknown) {
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function decimal(value: unknown) {
  const raw = text(value)
  return raw && /^\d+(\.\d+)?$/.test(raw) ? raw : undefined
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]) {
  return allowed.find((item) => item === value)
}

function list<T extends string>(value: unknown, allowed: readonly T[]) {
  const raw = text(value)
  if (!raw) return []
  return raw.split(',').filter((item): item is T => allowed.some((option) => option === item))
}

export function validateCatalogSearch(search: Record<string, unknown>): CatalogSearch {
  const page = Number(search.pagina)
  const selectedCategories = list(search.colecoes, categories)
  const selectedNetworks = list(search.redes, networks)
  const tab = oneOf(search.aba, nftTabs)
  const sort = oneOf(search.ordem, nftSorts)
  return {
    busca: text(search.busca),
    colecoes: selectedCategories.length ? selectedCategories.join(',') : undefined,
    redes: selectedNetworks.length ? selectedNetworks.join(',') : undefined,
    precoMin: decimal(search.precoMin),
    precoMax: decimal(search.precoMax),
    aba: tab === 'todos' ? undefined : tab,
    ordem: sort === 'recentes' ? undefined : sort,
    pagina: Number.isInteger(page) && page > 1 ? page : undefined,
  }
}

export function selectedCategories(search: CatalogSearch): Category[] {
  return list(search.colecoes, categories)
}

export function selectedNetworks(search: CatalogSearch): Network[] {
  return list(search.redes, networks)
}

export function toListParams(search: CatalogSearch): NftListParams {
  return {
    q: search.busca,
    categories: selectedCategories(search),
    networks: selectedNetworks(search),
    minPrice: search.precoMin,
    maxPrice: search.precoMax,
    tab: search.aba ?? 'todos',
    sort: search.ordem ?? 'recentes',
    page: search.pagina ?? 1,
    pageSize: catalogPageSize,
  }
}

export function toggleValue<T extends string>(values: T[], value: T) {
  const next = values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
  return next.length ? next.join(',') : undefined
}
