export type MockCoupon = {
  code: string
  percent: number
  expiresAt: string
}

export const couponFixtures: MockCoupon[] = [
  { code: 'KURIO10', percent: 10, expiresAt: '2099-12-31T23:59:59.000Z' },
  { code: 'BEMVINDO5', percent: 5, expiresAt: '2099-12-31T23:59:59.000Z' },
  { code: 'LANCAMENTO20', percent: 20, expiresAt: '2025-01-31T23:59:59.000Z' },
]
