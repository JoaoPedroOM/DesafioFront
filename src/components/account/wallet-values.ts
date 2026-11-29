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
