import { Fragment } from 'react'
import { Link } from '@tanstack/react-router'
import { Container } from './container'
import { SocialIcons } from './social-icons'

const features = [
  {
    mark: 'W',
    title: 'Segurança da carteira',
    description: 'Proteja sua carteira e colecione arte digital verificada com confiança.',
  },
  {
    mark: 'C',
    title: 'Criadores em destaque',
    description: 'Conheça artistas, estúdios e comunidades que moldam a cultura digital na rede.',
  },
  {
    mark: 'D',
    title: 'Alertas de lançamentos',
    description:
      'Receba calendários de cunhagem, novidades de listas de acesso e análises do mercado.',
  },
]

type FooterLink = {
  label: string
  to?: '/perfil' | '/carteiras'
}

const linkColumns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Meu perfil',
    links: [
      { label: 'Meu perfil', to: '/perfil' },
      { label: 'Minha coleção' },
      { label: 'Atividade' },
      { label: 'Estúdio do criador' },
      { label: 'Lista de interesse' },
    ],
  },
  {
    title: 'Central de ajuda',
    links: [
      { label: 'Central de ajuda' },
      { label: 'Como comprar NFTs' },
      { label: 'Carteira e segurança', to: '/carteiras' },
      { label: 'Política do mercado' },
      { label: 'Denunciar item' },
    ],
  },
  {
    title: 'Coleções',
    links: [
      { label: 'Arte digital' },
      { label: 'Fotografia' },
      { label: 'Música' },
      { label: 'Arte 3D' },
      { label: 'Utilidade' },
    ],
  },
]

const columnsGrid = 'grid grid-cols-[178.67px_178.67px_178.67px_228px] gap-x-[124px]'

export function Footer() {
  return (
    <footer className="hidden pb-6 lg:block">
      <Container>
        <section className="flex justify-between bg-surface-card px-5.75 py-6">
          {features.map((feature) => (
            <Fragment key={feature.mark}>
              <div className="flex w-[264.67px] flex-col gap-3 px-4">
                <span
                  aria-hidden
                  className="flex size-18.5 shrink-0 items-center justify-center rounded-full bg-primary text-2xl leading-none font-bold text-ink"
                >
                  {feature.mark}
                </span>
                <h2 className="text-[17px] leading-4 font-bold">{feature.title}</h2>
                <p className="max-w-51 text-sm leading-5.5 text-text-secondary">
                  {feature.description}
                </p>
              </div>
              <span aria-hidden className="w-px bg-primary" />
            </Fragment>
          ))}

          <div className="flex w-89.25 flex-col gap-3 px-4">
            <div className="flex flex-col gap-4">
              <h2 className="text-lg leading-4 font-bold">Antecipe-se ao próximo lançamento</h2>
              <form className="flex h-10 rounded-md bg-surface-dark shadow-[0_0_20px_#0a060473]">
                <label htmlFor="newsletter-email" className="sr-only">
                  E-mail
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  placeholder="digite seu e-mail..."
                  disabled
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm leading-4 placeholder:text-secondary"
                />
                <button
                  type="submit"
                  disabled
                  className="w-21.25 rounded-r-md bg-primary pr-1 pl-4 text-left text-lg leading-4 font-bold text-ink"
                >
                  Enviar
                </button>
              </form>
            </div>
            <p className="text-[13px] leading-5.5 text-text-secondary">
              Receba lançamentos selecionados, histórias de criadores e novidades do mercado.
            </p>
          </div>
        </section>

        <section
          className={`${columnsGrid} h-22 items-center bg-surface-dark p-8 text-sm leading-5.5`}
        >
          <span className="py-2 leading-none font-bold tracking-widest">KURIO</span>
          <p className="w-54.75">Feito para colecionadores, criadores e cultura</p>
          <span>contato@email.com</span>
          <span>+55 11 4002 8922</span>
        </section>

        <section className={`${columnsGrid} h-59 bg-surface-card p-8`}>
          {linkColumns.map((column) => (
            <div key={column.title} className="flex flex-col gap-2">
              <h2 className="text-lg leading-4 font-bold">{column.title}</h2>
              <ul className="text-sm leading-7.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link to={link.to} className="hover:text-primary">
                        {link.label}
                      </Link>
                    ) : (
                      link.label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-5">
              <h2 className="text-lg leading-4 font-bold">Redes sociais</h2>
              <SocialIcons />
            </div>
            <div className="flex flex-col gap-3">
              <h2 className="text-lg leading-4 font-bold">Carteiras compatíveis</h2>
              <p className="flex h-6.5 items-center rounded-md border border-border-soft bg-surface-dark px-2 text-[9px] leading-none font-bold tracking-[0.1px] text-text-accent">
                METAMASK • WALLETCONNECT • COINBASE
              </p>
            </div>
          </div>
        </section>

        <p className="mt-1.5 text-center text-sm leading-7.5">
          © 2026 Kurio. Propriedade digital para todos.
        </p>
      </Container>
    </footer>
  )
}
