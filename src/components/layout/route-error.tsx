import { useEffect, useRef } from 'react'
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Container } from './container'

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter()
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <Container className="flex flex-col items-start gap-4 py-12">
      <h1 ref={heading} tabIndex={-1} className="text-[28px] font-bold outline-none">
        Não foi possível carregar esta página
      </h1>
      <p role="alert" className="text-base leading-6 text-text-secondary">
        Verifique sua conexão e tente novamente.
      </p>
      <Button
        onClick={() => {
          reset()
          void router.invalidate()
        }}
      >
        Tentar novamente
      </Button>
    </Container>
  )
}
