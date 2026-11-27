import { Container } from './container'

type PagePlaceholderProps = {
  title: string
}

export function PagePlaceholder({ title }: PagePlaceholderProps) {
  return (
    <Container className="py-12">
      <h1 className="text-[28px] font-bold">{title}</h1>
    </Container>
  )
}
