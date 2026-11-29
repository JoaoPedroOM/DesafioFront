import type { EditionKind, Nft, Order } from '@/types/api'
import { couponFixtures, type MockCoupon } from './fixtures/coupons'
import { nftFixtures } from './fixtures/nfts'
import { userFixtures, type MockUser } from './fixtures/users'
import { walletFixtures, type MockWallet } from './fixtures/wallets'

const storageKey = 'kurio:mock-db'
const schemaVersion = 10

export type MockFavorite = {
  userId: string
  nftId: string
}

export type MockCartItem = {
  id: string
  nftId: string
  edition: EditionKind
  quantity: number
}

export type MockCart = {
  id: string
  userId: string | null
  items: MockCartItem[]
  couponCode: string | null
  version: number
}

export type MockOrder = Order & {
  userId: string
  idempotencyKey: string
  payload: string
  outcome: 'confirmado' | 'recusado'
}

export type MockSession = {
  token: string
  userId: string
  expiresAt: string
}

type Data = {
  nfts: Nft[]
  users: MockUser[]
  sessions: MockSession[]
  favorites: MockFavorite[]
  carts: MockCart[]
  coupons: MockCoupon[]
  wallets: MockWallet[]
  orders: MockOrder[]
}

type Stored = Data & { schemaVersion: number }

function seed(): Data {
  return structuredClone({
    nfts: nftFixtures,
    users: userFixtures,
    sessions: [],
    favorites: [],
    carts: [],
    coupons: couponFixtures,
    wallets: walletFixtures,
    orders: [],
  })
}

function load(): Data {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const stored = JSON.parse(raw) as Stored
      if (stored.schemaVersion === schemaVersion)
        return {
          nfts: stored.nfts,
          users: stored.users,
          sessions: stored.sessions,
          favorites: stored.favorites,
          carts: stored.carts,
          coupons: stored.coupons,
          wallets: stored.wallets,
          orders: stored.orders,
        }
    }
  } catch {
    return seed()
  }
  return seed()
}

export const db: Data = load()

export function persist() {
  try {
    const stored: Stored = { ...db, schemaVersion }
    localStorage.setItem(storageKey, JSON.stringify(stored))
  } catch {
    return
  }
}

export function resetDb() {
  Object.assign(db, seed())
  persist()
}
