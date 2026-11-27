import { createFileRoute } from '@tanstack/react-router'
import { Container } from '@/components/layout/container'
import { PagePlaceholder } from '@/components/layout/page-placeholder'
import { Button } from '@/components/ui/button'
import { useLogout } from '@/hooks/use-logout'
import { requireAuth } from '@/lib/require-auth'

export const Route = createFileRoute('/perfil')({
  beforeLoad: requireAuth,
  component: ProfilePage,
})

function ProfilePage() {
  const logout = useLogout()
  return (
    <>
      <PagePlaceholder title="Perfil do colecionador" />
      <Container>
        <Button variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()}>
          Sair
        </Button>
      </Container>
    </>
  )
}
