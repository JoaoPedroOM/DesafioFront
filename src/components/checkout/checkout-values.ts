import {
  emptyWallet,
  toWalletValues,
  validateWallet,
  type WalletData,
} from '@/components/account/wallet-values'
import type { CheckoutBuyer, Wallet } from '@/types/api'

export type CheckoutValues = WalletData & { username: string; note: string }

export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>

const usernamePattern = /^[a-z0-9_]{3,20}$/
export const maxNoteLength = 280

export function toCheckoutValues(wallet: Wallet | null, username: string): CheckoutValues {
  const values = wallet ? toWalletValues(wallet) : emptyWallet
  return {
    displayName: values.displayName,
    network: values.network,
    profileName: values.profileName,
    address: values.address,
    secondaryAddress: values.secondaryAddress,
    kind: values.kind,
    referralCode: values.referralCode,
    email: values.email,
    ensName: values.ensName,
    username,
    note: '',
  }
}

export function validateCheckout(values: CheckoutValues) {
  const errors: CheckoutErrors = validateWallet(values)
  if (!usernamePattern.test(values.username.trim())) {
    errors.username = 'Use de 3 a 20 caracteres: letras minúsculas, números ou _.'
  }
  if (values.note.trim().length > maxNoteLength) {
    errors.note = `Use no máximo ${maxNoteLength} caracteres.`
  }
  return errors
}

export function toBuyer(values: CheckoutValues): CheckoutBuyer | null {
  if (!values.network || !values.kind) return null
  return {
    displayName: values.displayName.trim(),
    username: values.username.trim().toLowerCase(),
    network: values.network,
    profileName: values.profileName.trim(),
    address: values.address.trim(),
    secondaryAddress: values.secondaryAddress.trim(),
    kind: values.kind,
    referralCode: values.referralCode.trim().toUpperCase(),
    email: values.email.trim().toLowerCase(),
    ensName: values.ensName.trim().toLowerCase(),
    note: values.note.trim(),
  }
}

export function shortAddress(address: string) {
  return address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address
}
