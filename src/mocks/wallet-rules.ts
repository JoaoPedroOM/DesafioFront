import { networks, walletKinds, type Network, type WalletInput } from '@/types/api'
import { emailPattern, text } from './validation'

export const ensPattern = /^[a-z0-9-]{3,}$/

const evmAddress = /^0x[a-fA-F0-9]{40}$/
const solanaAddress = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const ensAddress = /^(?:[a-z0-9-]+\.)*[a-z0-9-]{3,}\.eth$/
const referralPattern = /^[A-Z0-9]{4,12}$/

export type WalletData = Omit<WalletInput, 'alias'>

function validAddress(network: Network, address: string) {
  return network === 'solana' ? solanaAddress.test(address) : evmAddress.test(address)
}

export function parseWallet(input: Partial<Record<string, unknown>>) {
  const displayName = text(input.displayName)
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
  if (!referralPattern.test(referralCode)) fields.referralCode = 'Use de 4 a 12 letras ou números.'
  if (!emailPattern.test(email)) fields.email = 'Informe um e-mail válido.'
  if (!ensPattern.test(ensName)) {
    fields.ensName = 'Use pelo menos 3 caracteres: letras minúsculas, números ou hífen.'
  }

  const wallet: WalletData | null =
    network && kind
      ? {
          displayName,
          network,
          profileName,
          address,
          secondaryAddress,
          kind,
          referralCode,
          email,
          ensName,
        }
      : null
  return { fields, wallet }
}
