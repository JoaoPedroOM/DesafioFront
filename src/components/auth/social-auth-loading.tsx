import { Container } from '@/components/layout/container'

export function SocialAuthLoading() {
  return (
    <Container className="flex flex-col items-center gap-4 py-24 text-center">
      <span
        aria-hidden
        className="size-10 animate-spin rounded-full border-4 border-primary/30 border-t-primary motion-reduce:animate-none"
      />
      <p role="status" className="text-text-secondary">
        Concluindo seu login...
      </p>
    </Container>
  )
}
