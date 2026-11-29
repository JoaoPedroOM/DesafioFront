import type { Network, Wallet, WalletInput, WalletKind } from '@/types/api'

export type WalletValues = Omit<WalletInput, 'network' | 'kind'> & {
  network: Network | ''
  kind: WalletKind | ''
}

export const emptyWallet: WalletValues = {
  displayName: '',
  alias: '',
  network: '',
  profileName: '',
  address: '',
  secondaryAddress: '',
  kind: '',
  referralCode: '',
  email: '',
  ensName: '',
}

export function toWalletValues(wallet: Wallet): WalletValues {
  const { displayName, alias, network, profileName, address, secondaryAddress } = wallet
  const { kind, referralCode, email, ensName } = wallet
  return {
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
  }
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const evmAddress = /^0x[a-fA-F0-9]{40}$/
const solanaAddress = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const ensAddress = /^(?:[a-z0-9-]+\.)*[a-z0-9-]{3,}\.eth$/
const ensPattern = /^[a-z0-9-]{3,}$/
const referralPattern = /^[A-Z0-9]{4,12}$/

function validAddress(network: Network, address: string) {
  return network === 'solana' ? solanaAddress.test(address) : evmAddress.test(address)
}

export type WalletData = Omit<WalletValues, 'alias'>

export function validateWallet(values: WalletData) {
  const errors: Partial<Record<keyof WalletInput, string>> = {}
  const value = (name: keyof WalletData) => values[name].trim()
  if (value('displayName').length < 3) {
    errors.displayName = 'Informe um nome com pelo menos 3 caracteres.'
  }
  if (!values.network) errors.network = 'Selecione uma rede.'
  if (value('profileName').length < 3) {
    errors.profileName = 'Informe um nome de perfil com pelo menos 3 caracteres.'
  }
  if (values.network && !validAddress(values.network, value('address'))) {
    errors.address =
      values.network === 'solana'
        ? 'Informe um endereço Solana válido.'
        : 'Informe um endereço 0x com 40 caracteres hexadecimais.'
  }
  const secondary = value('secondaryAddress')
  if (
    values.network &&
    secondary &&
    !ensAddress.test(secondary.toLowerCase()) &&
    !validAddress(values.network, secondary)
  ) {
    errors.secondaryAddress = 'Informe um ENS terminado em .eth ou um endereço válido.'
  }
  if (!values.kind) errors.kind = 'Selecione uma carteira.'
  if (!referralPattern.test(value('referralCode').toUpperCase())) {
    errors.referralCode = 'Use de 4 a 12 letras ou números.'
  }
  if (!emailPattern.test(value('email'))) errors.email = 'Informe um e-mail válido.'
  if (!ensPattern.test(value('ensName').toLowerCase())) {
    errors.ensName = 'Use pelo menos 3 caracteres: letras minúsculas, números ou hífen.'
  }
  return errors
}
