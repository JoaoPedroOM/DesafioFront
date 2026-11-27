import type { User } from '@/types/api'

export type MockUser = User & { passwordHash: string }

export const userFixtures: MockUser[] = [
  {
    id: 'user-001',
    name: 'Ana Souza',
    email: 'ana@kurio.test',
    avatarUrl: null,
    passwordHash: 'f1299649dde49895c6ee4947b435590f8502462ebeeee8cffc01895cd2c5280e',
  },
  {
    id: 'user-002',
    name: 'Bruno Lima',
    email: 'bruno@kurio.test',
    avatarUrl: null,
    passwordHash: 'b8102716a3581f0a9d75df464f70e728da908436e5fbb3aa85335f60bdc71458',
  },
]
