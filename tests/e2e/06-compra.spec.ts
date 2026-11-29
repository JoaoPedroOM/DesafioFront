import { expect, test } from '@playwright/test'
import { open, signIn, storedOrders, users } from './support'

test('compra completa do catálogo ao recibo confirmado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'fluxo desktop')
  await open(page, '/')
  await signIn(page, users.ana)
  await open(page, '/')

  await page
    .getByRole('region', { name: 'Catálogo' })
    .getByRole('link', { name: /Emerald Ape #042/ })
    .first()
    .click()
  await expect(page.getByRole('heading', { level: 1, name: 'Emerald Ape #042' })).toBeVisible()
  await page.getByRole('button', { name: 'COMPRAR' }).click()
  await expect(page).toHaveURL(/\/carrinho$/)

  await page.getByRole('complementary').getByRole('link', { name: 'Conectar e finalizar' }).click()
  await expect(page).toHaveURL(/\/pagamento$/)
  const summary = page.getByRole('complementary')
  await expect(page.getByLabel('Endereço da carteira')).toHaveValue(
    '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
  )
  await summary.getByRole('button', { name: /MetaMask/ }).click()
  await expect(summary.getByText('MetaMask conectada.')).toBeVisible()
  await summary.getByRole('button', { name: 'Confirmar compra' }).click()

  const dialog = page.getByRole('dialog', { name: 'Revisar pedido' })
  await expect(dialog.getByText('Emerald Ape #042 (x 1)')).toBeVisible()
  await dialog.getByRole('button', { name: 'Pagar 1.202 ETH' }).click()

  await expect(page).toHaveURL(/\/pedidos\/ped-/)
  await expect(
    page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' }),
  ).toBeVisible()
  const items = page.getByRole('list', { name: 'NFTs comprados' })
  await expect(items).toContainText('Emerald Ape #042')
  await expect(items).toContainText('1.19 ETH')
  await expect(page.getByText('MetaMask', { exact: true })).toBeVisible()
  expect(await storedOrders(page)).toEqual(['confirmado'])
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Carrinho', exact: true }),
  ).toBeVisible()
})

test('compra completa no mobile @mobile', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'fluxo mobile')
  await open(page, '/')
  await signIn(page, users.ana)
  await open(page, '/mercado/nft-001')
  await page.getByRole('button', { name: 'Comprar NFT' }).click()
  await expect(page).toHaveURL(/\/carrinho$/)
  await page.getByRole('link', { name: 'Conectar e finalizar' }).last().click()
  await expect(page).toHaveURL(/\/pagamento$/)

  await expect(page.getByRole('button', { name: /^Coleção da Ana/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page
    .getByRole('button', { name: /Coinbase Wallet/ })
    .filter({ visible: true })
    .click()
  await expect(page.getByText('Coinbase Wallet conectada.').filter({ visible: true })).toBeVisible()
  await page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Pagar/ })
    .click()

  await expect(
    page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' }),
  ).toBeVisible()
  await expect(page.getByRole('list', { name: 'NFTs comprados' })).toContainText('Emerald Ape #042')
  expect(await storedOrders(page)).toEqual(['confirmado'])
})
