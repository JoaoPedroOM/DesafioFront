import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { sessionQuery } from '@/api/auth'
import { addFavorite, favoriteKeys, favoritesQuery, removeFavorite } from '@/api/favorites'
import type { Favorites } from '@/types/api'

function toggleId(favorites: Favorites | undefined, nftId: string, favorite: boolean) {
  const ids = (favorites?.nftIds ?? []).filter((id) => id !== nftId)
  return { nftIds: favorite ? [...ids, nftId] : ids }
}

export function useFavorite(nftId: string) {
  const queryClient = useQueryClient()
  const { data: session } = useQuery(sessionQuery())
  const userId = session?.user.id
  const queryKey = favoriteKeys.user(userId ?? '')
  const { data: favorites } = useQuery({
    ...favoritesQuery(userId ?? ''),
    enabled: Boolean(userId),
  })
  const isFavorite = Boolean(favorites?.nftIds.includes(nftId))

  const mutation = useMutation({
    mutationKey: [...favoriteKeys.all, 'toggle'],
    mutationFn: (favorite: boolean) => (favorite ? addFavorite(nftId) : removeFavorite(nftId)),
    onMutate: async (favorite) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData<Favorites>(queryKey, (current) => toggleId(current, nftId, favorite))
    },
    onError: (_error, favorite) => {
      queryClient.setQueryData<Favorites>(queryKey, (current) =>
        toggleId(current, nftId, !favorite),
      )
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: [...favoriteKeys.all, 'toggle'] }) === 1) {
        return queryClient.invalidateQueries({ queryKey })
      }
    },
  })

  const toggle = () => mutation.mutate(!isFavorite)

  return { isFavorite, signedIn: Boolean(userId), toggle, failed: mutation.isError }
}
