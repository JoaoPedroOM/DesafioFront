import { createFileRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col items-start justify-center gap-6 px-4">
      <h1 className="text-3xl font-bold">Kurio</h1>
      <p className="text-text-secondary">Setup do projeto</p>
      <div className="flex gap-3">
        <Button>Explorar</Button>
        <Button variant="outline">Secundário</Button>
      </div>
    </main>
  )
}
