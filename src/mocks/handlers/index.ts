import { http } from 'msw'
import { realtimeHandler } from '../realtime'
import { simulateNetwork } from '../scenario'
import { authHandlers } from './auth'
import { cartHandlers } from './cart'
import { favoriteHandlers } from './favorites'
import { nftHandlers } from './nfts'
import { orderHandlers } from './orders'
import { profileHandlers } from './profile'
import { walletHandlers } from './wallets'

export const handlers = [
  http.all('/api/*', simulateNetwork),
  ...authHandlers,
  ...nftHandlers,
  ...favoriteHandlers,
  ...cartHandlers,
  ...profileHandlers,
  ...walletHandlers,
  ...orderHandlers,
  realtimeHandler,
]
