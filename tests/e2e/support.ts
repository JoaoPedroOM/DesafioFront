import { expect, type Page } from '@playwright/test'

export const users = {
  ana: { email: 'ana@kurio.test', password: 'kurio123', name: 'Ana Souza' },
  bruno: { email: 'bruno@kurio.test', password: 'kurio456', name: 'Bruno Lima' },
}

type User = (typeof users)[keyof typeof users]

type NftChanges = { price?: string; edition?: string; available?: number }

type MockControls = {
  setScenario: (scenario: string) => void
  updateNft: (nftId: string, changes: NftChanges) => unknown
  publishStaleNft: (nftId: string) => unknown
  replayLastEvent: () => unknown
  dropRealtime: () => void
  realtimeClients: () => number
}

type MockWindow = Window & { kurioMocks?: MockControls }

export async function open(page: Page, path = '/') {
  await page.goto(path)
  await page.waitForFunction(() =>
    Boolean(navigator.serviceWorker.controller && (window as MockWindow).kurioMocks),
  )
}

export async function scenario(page: Page, name: string) {
  await page.evaluate((value) => (window as MockWindow).kurioMocks?.setScenario(value), name)
}

export async function updateNft(page: Page, nftId: string, changes: NftChanges) {
  await page.evaluate(
    ([id, value]) => {
      ;(window as MockWindow).kurioMocks?.updateNft(id, value)
    },
    [nftId, changes] as const,
  )
}

export async function publishStaleNft(page: Page, nftId: string) {
  await page.evaluate((id) => {
    ;(window as MockWindow).kurioMocks?.publishStaleNft(id)
  }, nftId)
}

export async function replayLastEvent(page: Page) {
  await page.evaluate(() => {
    ;(window as MockWindow).kurioMocks?.replayLastEvent()
  })
}

export async function dropRealtime(page: Page) {
  await page.evaluate(() => (window as MockWindow).kurioMocks?.dropRealtime())
}

export async function waitForRealtime(page: Page) {
  await page.waitForFunction(() => ((window as MockWindow).kurioMocks?.realtimeClients() ?? 0) > 0)
}

export async function api<T = unknown>(
  page: Page,
  path: string,
  init: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
) {
  return page.evaluate(
    async ({ path, init }) => {
      const token = localStorage.getItem('kurio:session-token')
      const response = await fetch(`/api${path}`, {
        method: init.method ?? 'GET',
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
        headers: {
          'Content-Type': 'application/json',
          'X-Cart-Id': localStorage.getItem('kurio:cart-id') ?? '',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...init.headers,
        },
      })
      return {
        status: response.status,
        body: (response.status === 204 ? null : await response.json()) as T,
      }
    },
    { path, init },
  )
}

export async function signIn(page: Page, user: User) {
  await page.evaluate(async (credentials) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })
    const session = (await response.json()) as { token: string }
    localStorage.setItem('kurio:session-token', session.token)
  }, user)
}

export async function addToCart(page: Page, nftId: string, edition: string, quantity = 1) {
  const result = await api(page, '/cart/items', {
    method: 'POST',
    body: { nftId, edition, quantity },
  })
  expect(result.status).toBe(201)
}

export async function storedOrders(page: Page) {
  return page.evaluate(() => {
    const raw = localStorage.getItem('kurio:mock-db')
    const db = raw ? (JSON.parse(raw) as { orders: { status: string }[] }) : { orders: [] }
    return db.orders.map((order) => order.status)
  })
}

export async function loginWithDialog(page: Page, user: User) {
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('E-mail').fill(user.email)
  await dialog.getByLabel('Senha', { exact: true }).fill(user.password)
  await dialog.getByRole('button', { name: 'Entrar', exact: true }).last().click()
  await expect(dialog).toBeHidden()
}
