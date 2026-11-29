import { expect, test, type Page } from '@playwright/test'
import {
  addToCart,
  dropRealtime,
  open,
  publishStaleNft,
  replayLastEvent,
  signIn,
  storedOrders,
  updateNft,
  users,
  waitForRealtime,
} from './support'

test.skip(({ isMobile }) => isMobile, 'fluxo desktop')

async function startPayment(page: Page) {
  await open(page, '/')
  await signIn(page, users.ana)
  await addToCart(page, 'nft-004', 'aberta')
  await open(page, '/pagamento')
  await waitForRealtime(page)
  const summary = page.getByRole('complementary')
  await summary.getByRole('button', { name: /MetaMask/ }).click()
  await expect(summary.getByText('MetaMask conectada.')).toBeVisible()
  await summary.getByRole('button', { name: 'Confirmar compra' }).click()
  const dialog = page.getByRole('dialog', { name: 'Revisar pedido' })
  await dialog.getByRole('button', { name: /^Pagar/ }).click()
  await expect(dialog.getByText('Aguardando a confirmação do pagamento...')).toBeVisible()
  return dialog
}

test('eventos duplicados e antigos não alteram o estado', async ({ page }) => {
  await open(page, '/mercado/nft-002')
  await waitForRealtime(page)
  const main = page.getByRole('main')
  await updateNft(page, 'nft-002', { price: '7.77' })
  await expect(main.getByText('7.77 ETH').first()).toBeVisible()

  await updateNft(page, 'nft-002', { price: '8.88' })
  await expect(main.getByText('8.88 ETH').first()).toBeVisible()
  await replayLastEvent(page)
  await publishStaleNft(page, 'nft-002')
  await page.waitForTimeout(500)
  await expect(main.getByText('8.88 ETH').first()).toBeVisible()
  await expect(main.getByText('0.01 ETH')).toHaveCount(0)
  await expect(main.getByText('7.77 ETH')).toHaveCount(0)
})

test('queda de conexão com pedido pendente reconcilia sem nova compra', async ({ page }) => {
  await startPayment(page)
  await dropRealtime(page)
  await expect(page).toHaveURL(/\/pedidos\/ped-/, { timeout: 8_000 })
  await expect(
    page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' }),
  ).toBeVisible()
  expect(await storedOrders(page)).toEqual(['confirmado'])
})

test('recarregar com pedido pendente retoma o mesmo pedido', async ({ page }) => {
  await startPayment(page)
  const orderId = await page.evaluate(() => {
    const raw = localStorage.getItem('kurio:mock-db')
    const db = raw ? (JSON.parse(raw) as { orders: { id: string }[] }) : { orders: [] }
    return db.orders[0]?.id
  })
  expect(orderId).toBeTruthy()
  await open(page, `/pedidos/${orderId}`)
  await expect(
    page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' }),
  ).toBeVisible({ timeout: 8_000 })
  expect(await storedOrders(page)).toEqual(['confirmado'])
})
