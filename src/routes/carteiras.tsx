import { createFileRoute } from '@tanstack/react-router'
import { WalletsPage } from '@/components/account/wallets-page'
import { requireAuth } from '@/lib/require-auth'

export const Route = createFileRoute('/carteiras')({
  beforeLoad: requireAuth,
  component: WalletsPage,
})
