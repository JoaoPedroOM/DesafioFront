import { http, HttpResponse } from 'msw'
import {
  walletSlots,
  type ApiError,
  type Wallet,
  type WalletInput,
  type Wallets,
} from '@/types/api'
import { db, persist } from '../db'
import { authenticate, unauthorized } from '../session'
import { text, validationError } from '../validation'
import { parseWallet } from '../wallet-rules'

function list(userId: string): Wallets {
  const find = (slot: string) => {
    const wallet = db.wallets.find((item) => item.userId === userId && item.slot === slot)
    if (!wallet) return null
    const { displayName, alias, network, profileName, address, secondaryAddress } = wallet
    const { kind, referralCode, email, ensName, updatedAt } = wallet
    const result: Wallet = {
      slot: wallet.slot,
      displayName,
      alias,
      network,
      profileName,
      address,
      secondaryAddress,
      kind,
      referralCode,
      email,
      ensName,
      updatedAt,
    }
    return result
  }
  return { principal: find('principal'), secundaria: find('secundaria') }
}

export const walletHandlers = [
  http.get('/api/wallets', ({ request }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    return HttpResponse.json(list(auth.user.id))
  }),

  http.put('/api/wallets/:slot', async ({ request, params }) => {
    const auth = authenticate(request)
    if (!auth) return unauthorized()
    const slot = walletSlots.find((item) => item === params.slot)
    if (!slot) {
      const body: ApiError = { code: 'NOT_FOUND', message: 'Carteira não encontrada.' }
      return HttpResponse.json(body, { status: 404 })
    }

    const input = (await request.json()) as Partial<Record<keyof WalletInput, unknown>>
    const alias = text(input.alias)
    const parsed = parseWallet(input)
    const fields = { ...parsed.fields }
    if (alias.length < 2 || alias.length > 30) {
      fields.alias = 'Informe um apelido com 2 a 30 caracteres.'
    }
    if (!parsed.wallet || Object.keys(fields).length) return validationError(fields)

    const wallet = {
      ...parsed.wallet,
      userId: auth.user.id,
      slot,
      alias,
      updatedAt: new Date().toISOString(),
    }
    db.wallets = [
      ...db.wallets.filter((item) => !(item.userId === auth.user.id && item.slot === slot)),
      wallet,
    ]
    persist()
    return HttpResponse.json(list(auth.user.id))
  }),
]
