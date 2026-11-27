const posts = [
  {
    meta: '12 de setembro | Leitura de 6 min',
    title: 'Como funciona a propriedade de NFTs',
    description: 'Aprenda a colecionar, negociar e verificar ativos digitais.',
    image: '/images/nfts/neon-vessel.webp',
  },
  {
    meta: '13 de setembro | Leitura de 2 min',
    title: '10 artistas digitais para acompanhar',
    description: 'Conheça criadores que moldam a cultura digital.',
    image: '/images/nfts/emerald-ape.webp',
  },
  {
    meta: '15 de setembro | Leitura de 3 min',
    title: 'Raridade, atributos e procedência',
    description: 'Entenda raridade, procedência, direitos autorais e utilidade.',
    image: '/images/nfts/sage-nomad.webp',
  },
  {
    meta: '15 de setembro | Leitura de 2 min',
    title: 'Como proteger sua carteira',
    description: 'Proteja sua carteira, seus ativos e sua identidade.',
    image: '/images/nfts/golden-beat.webp',
  },
]

export function Blog() {
  return (
    <section aria-labelledby="blog-title" className="hidden flex-col gap-10 lg:flex">
      <div className="flex flex-col gap-3 text-center">
        <h2 id="blog-title" className="text-[28px] leading-none font-bold">
          Diário da Cunhagem
        </h2>
        <p className="text-sm leading-none text-text-secondary">
          Histórias, guias e insights para colecionadores sobre o universo da propriedade digital.
        </p>
      </div>
      <ul className="flex gap-6">
        {posts.map((post) => (
          <li key={post.title} className="w-67 overflow-hidden rounded-lg bg-surface-card">
            <article>
              <img src={post.image} alt="" loading="lazy" className="h-48.75 w-full object-cover" />
              <div className="flex flex-col gap-2 px-4 pt-3 pb-4">
                <p className="text-xs leading-4 font-medium text-text-secondary">{post.meta}</p>
                <h3 className="text-base leading-none font-bold">{post.title}</h3>
                <p className="text-xs leading-4 font-medium text-text-secondary">
                  {post.description}
                </p>
                <span
                  aria-disabled="true"
                  className="flex gap-1 text-xs leading-3.5 font-bold text-text-accent"
                >
                  Ler mais <span aria-hidden>→</span>
                </span>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
