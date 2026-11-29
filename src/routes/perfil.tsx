import { createFileRoute } from '@tanstack/react-router'
import { ProfilePage } from '@/components/account/profile-page'
import { requireAuth } from '@/lib/require-auth'

export const Route = createFileRoute('/perfil')({
  beforeLoad: requireAuth,
  component: ProfilePage,
})
