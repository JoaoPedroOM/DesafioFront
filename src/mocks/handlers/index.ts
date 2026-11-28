import { http } from 'msw'
import { simulateNetwork } from '../scenario'
import { authHandlers } from './auth'
import { cartHandlers } from './cart'
import { favoriteHandlers } from './favorites'
import { nftHandlers } from './nfts'

export const handlers = [
  http.all('/api/*', simulateNetwork),
  ...authHandlers,
  ...nftHandlers,
  ...favoriteHandlers,
  ...cartHandlers,
]
