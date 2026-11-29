import { http, HttpResponse } from 'msw'
import {
  networks,
  walletKinds,
  walletSlots,
  type ApiError,
  type Wallet,
  type WalletInput,
  type Wallets,
} from '@/types/api'
import { db, persist } from '../db'
import { authenticate, unauthorized } from '../session'
import { emailPattern, text, validationError } from '../validation'
import { ensPattern } from './profile'

const evmAddress = /^0x[a-fA-F0-9]{40}$/
const solanaAddress = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const ensAddress = /^[a-z0-9-]{3,}\.eth$/
const referralPattern = /^[A-Z0-9]{4,12}$/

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

function validAddress(network: string, address: string) {
  return network === 'solana' ? solanaAddress.test(address) : evmAddress.test(address)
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
    const displayName = text(input.displayName)
    const alias = text(input.alias)
    const network = networks.find((item) => item === input.network)
    const profileName = text(input.profileName)
    const address = text(input.address)
    const secondaryAddress = text(input.secondaryAddress)
    const kind = walletKinds.find((item) => item === input.kind)
    const referralCode = text(input.referralCode).toUpperCase()
    const email = text(input.email).toLowerCase()
    const ensName = text(input.ensName).toLowerCase()

    const fields: Record<string, string> = {}
    if (displayName.length < 3) fields.displayName = 'Informe um nome com pelo menos 3 caracteres.'
    if (alias.length < 2 || alias.length > 30) {
      fields.alias = 'Informe um apelido com 2 a 30 caracteres.'
    }
    if (!network) fields.network = 'Selecione uma rede.'
    if (profileName.length < 3) {
      fields.profileName = 'Informe um nome de perfil com pelo menos 3 caracteres.'
    }
    if (network && !validAddress(network, address)) {
      fields.address =
        network === 'solana'
          ? 'Informe um endereço Solana válido.'
          : 'Informe um endereço 0x com 40 caracteres hexadecimais.'
    }
    if (
      network &&
      secondaryAddress &&
      !ensAddress.test(secondaryAddress.toLowerCase()) &&
      !validAddress(network, secondaryAddress)
    ) {
      fields.secondaryAddress = 'Informe um ENS terminado em .eth ou um endereço válido.'
    }
    if (!kind) fields.kind = 'Selecione uma carteira.'
    if (!referralPattern.test(referralCode)) {
      fields.referralCode = 'Use de 4 a 12 letras ou números.'
    }
    if (!emailPattern.test(email)) fields.email = 'Informe um e-mail válido.'
    if (!ensPattern.test(ensName)) {
      fields.ensName = 'Use pelo menos 3 caracteres: letras minúsculas, números ou hífen.'
    }
    if (!network || !kind || Object.keys(fields).length) return validationError(fields)

    const wallet = {
      userId: auth.user.id,
      slot,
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
