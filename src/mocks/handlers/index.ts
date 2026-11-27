import { http } from 'msw'
import { simulateNetwork } from '../scenario'
import { nftHandlers } from './nfts'

export const handlers = [http.all('/api/*', simulateNetwork), ...nftHandlers]
