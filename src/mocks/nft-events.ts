import type { EditionKind, Nft, NftUpdate } from '@/types/api'
import { db, persist } from './db'
import { publish } from './realtime'

export type NftChanges = {
  price?: string
  edition?: EditionKind
  available?: number
}

function toUpdate(nft: Nft): NftUpdate {
  return { id: nft.id, price: nft.price, editions: nft.editions, version: nft.version }
}

export function publishNft(nft: Nft) {
  return publish('nft.updated', nft.id, nft.version, toUpdate(nft))
}

export function updateNft(nftId: string, changes: NftChanges) {
  const nft = db.nfts.find((item) => item.id === nftId)
  if (!nft) return null
  if (changes.price && changes.price !== nft.price) {
    nft.previousPrice = nft.price
    nft.price = changes.price
  }
  const edition = nft.editions.find((item) => item.kind === changes.edition)
  if (edition && typeof changes.available === 'number' && changes.available >= 0) {
    edition.available = Math.floor(changes.available)
  }
  nft.version += 1
  persist()
  return publishNft(nft)
}

export function publishStaleNft(nftId: string) {
  const nft = db.nfts.find((item) => item.id === nftId)
  if (!nft) return null
  return publish('nft.updated', nft.id, nft.version - 1, {
    ...toUpdate(nft),
    price: '0.01',
    version: nft.version - 1,
  })
}
