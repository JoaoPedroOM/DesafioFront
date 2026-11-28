import { queryOptions } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { FavoriteInput, Favorites } from '@/types/api'

export const favoriteKeys = {
  all: ['favorites'] as const,
  user: (userId: string) => [...favoriteKeys.all, userId] as const,
}

export function favoritesQuery(userId: string) {
  return queryOptions({
    queryKey: favoriteKeys.user(userId),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Favorites>('/favorites', { signal })
      return data
    },
  })
}

export async function addFavorite(nftId: string) {
  const input: FavoriteInput = { nftId }
  const { data } = await api.post<Favorites>('/favorites', input)
  return data
}

export async function removeFavorite(nftId: string) {
  const { data } = await api.delete<Favorites>(`/favorites/${nftId}`)
  return data
}
