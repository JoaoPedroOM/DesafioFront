import type { Wallet } from '@/types/api'

export type MockWallet = Wallet & { userId: string }

export const walletFixtures: MockWallet[] = [
  {
    userId: 'user-001',
    slot: 'principal',
    displayName: 'Ana Souza',
    alias: 'Coleção da Ana',
    network: 'ethereum',
    profileName: 'anasouza',
    address: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
    secondaryAddress: '',
    kind: 'metamask',
    referralCode: 'KURIOANA',
    email: 'ana@kurio.test',
    ensName: 'anasouza',
    updatedAt: '2026-11-01T12:00:00.000Z',
  },
]
