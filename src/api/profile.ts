import { queryOptions } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { PasswordInput, Profile, ProfileInput } from '@/types/api'

export const profileKey = ['profile'] as const

export function profileQuery() {
  return queryOptions({
    queryKey: profileKey,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Profile>('/profile', { signal })
      return data
    },
  })
}

export async function updateProfile(input: ProfileInput) {
  const { data } = await api.put<Profile>('/profile', input)
  return data
}

export async function changePassword(input: PasswordInput) {
  await api.put('/profile/password', input)
}
