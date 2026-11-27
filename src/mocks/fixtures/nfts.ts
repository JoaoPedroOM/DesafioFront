import {
  categories,
  editionKinds,
  networks,
  type Edition,
  type EditionKind,
  type Network,
  type Nft,
} from '@/types/api'

type Art = {
  image: string
  collection: string
  attributes: string[]
}

const arts = {
  emerald: {
    image: '/images/nfts/emerald-ape.webp',
    collection: 'Kurio Apes',
    attributes: ['Óculos', 'Esmeralda', 'Raro'],
  },
  sage: {
    image: '/images/nfts/sage-nomad.webp',
    collection: 'Kurio Nomads',
    attributes: ['Chapéu', 'Moletom', 'Comum'],
  },
  neon: {
    image: '/images/nfts/neon-vessel.webp',
    collection: 'Kurio Vessels',
    attributes: ['Terno', 'Gola alta', 'Raro'],
  },
  golden: {
    image: '/images/nfts/golden-beat.webp',
    collection: 'Kurio Beats',
    attributes: ['Fones', 'Dourado', 'Incomum'],
  },
} satisfies Record<string, Art>

type ArtKey = keyof typeof arts

type Seed = {
  name: string
  art: ArtKey
  price: string
  previousPrice?: string
}

const figmaSeeds: Seed[] = [
  { name: 'Emerald Ape #042', art: 'emerald', price: '1.19' },
  { name: 'Sage Nomad #009', art: 'sage', price: '1.69' },
  { name: 'Neon Vessel #552', art: 'neon', price: '1.99', previousPrice: '2.29' },
  { name: 'Cosmic Bloom #118', art: 'sage', price: '1.29' },
  { name: 'Violet Nomad #314', art: 'sage', price: '1.39' },
  { name: 'Ivory Baron #088', art: 'neon', price: '1.79' },
  { name: 'Golden Beat #207', art: 'golden', price: '0.99' },
  { name: 'Golden Signal #160', art: 'golden', price: '0.39' },
]

const generatedPrices = [
  '0.02',
  '0.15',
  '0.48',
  '0.75',
  '2.05',
  '3.40',
  '5.25',
  '8.90',
  '12.30',
  '0.64',
  '1.05',
  '2.75',
  '4.10',
  '0.33',
]

const generatedSeeds: Seed[] = Array.from({ length: 28 }, (_, index) => {
  const base = figmaSeeds[index % figmaSeeds.length]
  const number = String(((index + 1) * 37 + 11) % 900).padStart(3, '0')
  const price = generatedPrices[index % generatedPrices.length]
  return {
    name: base.name.replace(/#\d+$/, `#${number}`),
    art: base.art,
    price,
    previousPrice: index % 5 === 0 ? (Number(price) + 0.3).toFixed(2) : undefined,
  }
})

const editionStock: Record<EditionKind, number[]> = {
  '1/1': [1, 0],
  '1/10': [10, 4, 0],
  '1/50': [50, 23, 2],
  aberta: [500],
}

function editionsFor(index: number): Edition[] {
  return editionKinds.map((kind) => {
    const stock = editionStock[kind]
    return { kind, available: stock[index % stock.length] }
  })
}

function dayOffset(index: number) {
  const date = new Date(Date.UTC(2026, 10, 20))
  date.setUTCDate(date.getUTCDate() - index * 2)
  return date.toISOString()
}

const networkNames: Record<Network, string> = {
  ethereum: 'Ethereum',
  polygon: 'Polygon',
  solana: 'Solana',
}

const ratings = [4.8, 4.5, 4.9, 4.2, 4.7, 3.9]
const contracts = ['0x7A42...19E8', '0x3F91...C27A', '0xB5D0...4E13', '0x92CE...7B05']

export const nftFixtures: Nft[] = [...figmaSeeds, ...generatedSeeds].map((seed, index) => {
  const art: Art = arts[seed.art]
  const number = seed.name.split('#')[1]
  const network = networks[(index + Math.floor(index / categories.length)) % networks.length]
  const royalty = 5
  return {
    id: `nft-${String(index + 1).padStart(3, '0')}`,
    tokenId: `#${number.padStart(4, '0')}`,
    name: seed.name,
    collection: art.collection,
    creator: 'Nova Sato',
    category: categories[index % categories.length],
    network,
    image: art.image,
    gallery: [
      art.image,
      ...Object.values(arts)
        .filter((item) => item.image !== art.image)
        .map((item) => item.image),
    ],
    price: seed.price,
    previousPrice: seed.previousPrice ?? null,
    rating: ratings[index % ratings.length],
    reviewCount: 19 + ((index * 7) % 40),
    sales: (index * 53) % 120,
    description: `Um colecionável digital finalizado à mão da coleção ${art.collection}, verificado na ${networkNames[network]}, com arte desbloqueável e acesso para colecionadores.`,
    story: `${seed.name} é uma obra digital finalizada à mão da coleção ${art.collection}. Cada atributo fica armazenado nos metadados do token e verificado na ${networkNames[network]}. A obra explora identidade, movimento e luz em um mundo digital sem fronteiras. A propriedade inclui a arte em alta resolução, lançamentos exclusivos para colecionadores e um registro permanente de procedência registrada na rede. Nova Sato recebe ${royalty}% de direitos autorais nas vendas secundárias, apoiando novos trabalhos e lançamentos da comunidade.`,
    contractAddress: contracts[index % contracts.length],
    royalty,
    attributes: art.attributes,
    editions: editionsFor(index),
    listedAt: dayOffset(index),
    version: 1,
  }
})
