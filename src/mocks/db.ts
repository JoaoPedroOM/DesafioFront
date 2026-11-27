import type { Nft } from '@/types/api'
import { nftFixtures } from './fixtures/nfts'
import { userFixtures, type MockUser } from './fixtures/users'

const storageKey = 'kurio:mock-db'
const schemaVersion = 3

type Data = {
  nfts: Nft[]
  users: MockUser[]
}

type Stored = Data & { schemaVersion: number }

function seed(): Data {
  return structuredClone({ nfts: nftFixtures, users: userFixtures })
}

function load(): Data {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const stored = JSON.parse(raw) as Stored
      if (stored.schemaVersion === schemaVersion) return { nfts: stored.nfts, users: stored.users }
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
