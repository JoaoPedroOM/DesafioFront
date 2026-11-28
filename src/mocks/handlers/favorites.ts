import { http, HttpResponse } from 'msw'
import type { ApiError, FavoriteInput, Favorites } from '@/types/api'
import { db, persist } from '../db'
import { getScenario } from '../scenario'
import { authenticate, unauthorized } from '../session'

function list(userId: string): Favorites {
  return {
    nftIds: db.favorites.filter((item) => item.userId === userId).map((item) => item.nftId),
  }
}

function mutationFailure() {
  const body: ApiError = {
    code: 'SERVICE_UNAVAILABLE',
    message: 'Não foi possível atualizar seus favoritos. Tente novamente.',
  }
  return HttpResponse.json(body, { status: 503 })
}

function notFound() {
  const body: ApiError = { code: 'NOT_FOUND', message: 'NFT não encontrado.' }
  return HttpResponse.json(body, { status: 404 })
}

export const favoriteHandlers = [
  http.get('/api/favorites', ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    return HttpResponse.json(list(auth.user.id))
  }),

  http.post('/api/favorites', async ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    if (getScenario() === 'falha-favoritos') return mutationFailure()

    const { nftId } = (await request.json()) as Partial<FavoriteInput>
    if (!db.nfts.some((nft) => nft.id === nftId)) return notFound()

    const userId = auth.user.id
    if (!db.favorites.some((item) => item.userId === userId && item.nftId === nftId)) {
      db.favorites.push({ userId, nftId: String(nftId) })
      persist()
    }
    return HttpResponse.json(list(userId), { status: 201 })
  }),

  http.delete('/api/favorites/:nftId', ({ request, params }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    if (getScenario() === 'falha-favoritos') return mutationFailure()

    const userId = auth.user.id
    db.favorites = db.favorites.filter(
      (item) => !(item.userId === userId && item.nftId === params.nftId),
    )
    persist()
    return HttpResponse.json(list(userId))
  }),
]
