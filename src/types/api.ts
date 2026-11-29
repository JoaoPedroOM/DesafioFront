export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'SERVICE_UNAVAILABLE'
  | 'QUOTE_CHANGED'

export type ApiError = {
  code: ApiErrorCode
  message: string
  fields?: Record<string, string>
}

export type Paginated<T> = {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export const categories = [
  'arte-digital',
  'fotografia',
  'musica',
  'arte-3d',
  'colecionaveis',
  'generativa',
  'jogos',
  'assinaturas',
  'utilidade',
] as const

export type Category = (typeof categories)[number]

export const networks = ['ethereum', 'polygon', 'solana'] as const

export type Network = (typeof networks)[number]

export const editionKinds = ['1/1', '1/10', '1/50', 'aberta'] as const

export type EditionKind = (typeof editionKinds)[number]

export type Edition = {
  kind: EditionKind
  available: number
}

export type Nft = {
  id: string
  tokenId: string
  name: string
  collection: string
  creator: string
  category: Category
  network: Network
  image: string
  gallery: string[]
  price: string
  previousPrice: string | null
  rating: number
  reviewCount: number
  sales: number
  description: string
  story: string
  contractAddress: string
  royalty: number
  attributes: string[]
  editions: Edition[]
  listedAt: string
  version: number
}

export const nftTabs = ['todos', 'novos', 'em-alta'] as const

export type NftTab = (typeof nftTabs)[number]

export const nftSorts = ['recentes', 'menor-preco', 'maior-preco'] as const

export type NftSort = (typeof nftSorts)[number]

export type NftListParams = {
  q?: string
  categories?: Category[]
  networks?: Network[]
  minPrice?: string
  maxPrice?: string
  tab?: NftTab
  sort?: NftSort
  page?: number
  pageSize?: number
}

export type NftFacets = {
  categories: Record<Category, number>
  networks: Record<Network, number>
  priceRange: { min: string; max: string }
}

export type NftListResponse = Paginated<Nft> & { facets: NftFacets }

export type User = {
  id: string
  name: string
  email: string
  avatarUrl: string | null
}

export type Highlights = {
  carousel: Nft[]
  featured: Nft
}

export type Session = {
  user: User
  token: string
  expiresAt: string
}

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = {
  name: string
  email: string
  password: string
}

export type SocialLoginInput = {
  name: string
  email: string
  avatarUrl: string | null
}

export type Favorites = {
  nftIds: string[]
}

export type FavoriteInput = {
  nftId: string
}

export type CartItem = {
  id: string
  nftId: string
  name: string
  image: string
  tokenId: string
  edition: EditionKind
  quantity: number
  available: number
  unitPrice: string
  lineTotal: string
}

export type CartQuote = {
  subtotal: string
  discount: string
  networkFee: string
  total: string
}

export type AppliedCoupon = {
  code: string
  percent: number
}

export type Cart = {
  items: CartItem[]
  coupon: AppliedCoupon | null
  quote: CartQuote
  version: number
}

export type AddCartItemInput = {
  nftId: string
  edition: EditionKind
  quantity: number
}

export type UpdateCartItemInput = {
  quantity: number
}

export type CouponInput = {
  code: string
}

export type MergeCartInput = {
  cartId: string
}

export type Profile = {
  id: string
  name: string
  username: string
  email: string
  ensName: string
  walletAlias: string
  avatarUrl: string | null
}

export type ProfileInput = Omit<Profile, 'id'>

export type PasswordInput = {
  currentPassword: string
  newPassword: string
}

export const walletSlots = ['principal', 'secundaria'] as const

export type WalletSlot = (typeof walletSlots)[number]

export const walletKinds = ['walletconnect', 'metamask', 'coinbase', 'phantom'] as const

export type WalletKind = (typeof walletKinds)[number]

export type WalletInput = {
  displayName: string
  alias: string
  network: Network
  profileName: string
  address: string
  secondaryAddress: string
  kind: WalletKind
  referralCode: string
  email: string
  ensName: string
}

export type Wallet = WalletInput & {
  slot: WalletSlot
  updatedAt: string
}

export type Wallets = Record<WalletSlot, Wallet | null>

export const walletProviders = ['walletconnect', 'metamask', 'coinbase'] as const

export type WalletProvider = (typeof walletProviders)[number]

export type WalletConnection = {
  provider: WalletProvider
  connectedAt: string
}

export type ConnectWalletInput = {
  provider: WalletProvider
}

export type CheckoutBuyer = Omit<WalletInput, 'alias'> & {
  username: string
  note: string
}

export const orderStatuses = ['pendente', 'confirmado', 'recusado'] as const

export type OrderStatus = (typeof orderStatuses)[number]

export type OrderItem = Omit<CartItem, 'id' | 'available'>

export type Order = {
  id: string
  status: OrderStatus
  items: OrderItem[]
  coupon: AppliedCoupon | null
  quote: CartQuote
  buyer: CheckoutBuyer
  provider: WalletProvider
  failureReason: string | null
  transactionHash: string | null
  createdAt: string
  updatedAt: string
  version: number
}

export type CreateOrderInput = {
  buyer: CheckoutBuyer
  provider: WalletProvider
  quoteTotal: string
}

export const realtimeEventTypes = ['nft.updated', 'order.updated'] as const

export type RealtimeEventType = (typeof realtimeEventTypes)[number]

export type RealtimeEvent<T> = {
  id: string
  type: RealtimeEventType
  resourceId: string
  version: number
  emittedAt: string
  data: T
}

export type NftUpdate = Pick<Nft, 'id' | 'price' | 'editions' | 'version'>
