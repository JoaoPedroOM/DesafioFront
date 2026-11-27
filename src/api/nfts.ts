import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Highlights, NftListParams, NftListResponse } from '@/types/api'

function toQuery(params: NftListParams) {
  return {
    q: params.q || undefined,
    categories: params.categories?.length ? params.categories.join(',') : undefined,
    networks: params.networks?.length ? params.networks.join(',') : undefined,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    tab: params.tab,
    sort: params.sort,
    page: params.page,
    pageSize: params.pageSize,
  }
}

export const nftKeys = {
  all: ['nfts'] as const,
  list: (params: NftListParams) => [...nftKeys.all, 'list', params] as const,
  highlights: () => [...nftKeys.all, 'highlights'] as const,
}

export function nftListQuery(params: NftListParams) {
  return queryOptions({
    queryKey: nftKeys.list(params),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<NftListResponse>('/nfts', { params: toQuery(params), signal })
      return data
    },
    placeholderData: keepPreviousData,
  })
}

export function highlightsQuery() {
  return queryOptions({
    queryKey: nftKeys.highlights(),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Highlights>('/highlights', { signal })
      return data
    },
  })
}
