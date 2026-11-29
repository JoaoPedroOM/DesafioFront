import type { User } from '@/types/api'

export type MockUser = User & {
  username: string
  ensName: string
  walletAlias: string
  passwordHash: string
}

export const userFixtures: MockUser[] = [
  {
    id: 'user-001',
    name: 'Ana Souza',
    username: 'anasouza',
    email: 'ana@kurio.test',
    ensName: 'anasouza',
    walletAlias: 'Coleção da Ana',
    avatarUrl: null,
    passwordHash: 'f1299649dde49895c6ee4947b435590f8502462ebeeee8cffc01895cd2c5280e',
  },
  {
    id: 'user-002',
    name: 'Bruno Lima',
    username: 'brunolima',
    email: 'bruno@kurio.test',
    ensName: 'brunolima',
    walletAlias: 'Cofre do Bruno',
    avatarUrl: null,
    passwordHash: 'b8102716a3581f0a9d75df464f70e728da908436e5fbb3aa85335f60bdc71458',
  },
]
