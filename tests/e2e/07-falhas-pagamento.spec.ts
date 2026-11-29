import { expect, test, type Page } from '@playwright/test'
import { addToCart, open, scenario, signIn, storedOrders, users } from './support'

test.skip(({ isMobile }) => isMobile, 'fluxo desktop')

async function openReview(page: Page) {
  await open(page, '/')
  await signIn(page, users.ana)
  await addToCart(page, 'nft-001', '1/50')
  await open(page, '/pagamento')
  const summary = page.getByRole('complementary')
  await summary.getByRole('button', { name: /MetaMask/ }).click()
  await expect(summary.getByText('MetaMask conectada.')).toBeVisible()
  await summary.getByRole('button', { name: 'Confirmar compra' }).click()
  return page.getByRole('dialog', { name: 'Revisar pedido' })
}

test('pagamento recusado mantém o carrinho e permite nova tentativa', async ({ page }) => {
  const dialog = await openReview(page)
  await scenario(page, 'pagamento-recusado')
  await dialog.getByRole('button', { name: /^Pagar/ }).click()
  await expect(dialog.getByRole('alert')).toHaveText('O pagamento foi recusado pela carteira.')
  await expect(dialog.getByRole('button', { name: 'Tentar novamente' })).toBeVisible()
  expect(await storedOrders(page)).toEqual(['recusado'])

  await scenario(page, 'padrao')
  await dialog.getByRole('button', { name: 'Tentar novamente' }).click()
  await dialog.getByRole('button', { name: /^Pagar/ }).click()
  await expect(page).toHaveURL(/\/pedidos\/ped-/)
  expect(await storedOrders(page)).toEqual(['recusado', 'confirmado'])
})

test('clique repetido em Pagar cria um único pedido', async ({ page }) => {
  const dialog = await openReview(page)
  await dialog.getByRole('button', { name: /^Pagar/ }).dblclick()
  await expect(page).toHaveURL(/\/pedidos\/ped-/)
  expect(await storedOrders(page)).toEqual(['confirmado'])
})

test('timeout após criar o pedido recupera o mesmo pedido', async ({ page }) => {
  test.setTimeout(90_000)
  const dialog = await openReview(page)
  await scenario(page, 'timeout-pedido')
  await dialog.getByRole('button', { name: /^Pagar/ }).click()
  await expect(dialog.getByText('Enviando pedido...')).toBeVisible()
  await expect(page).toHaveURL(/\/pedidos\/ped-/, { timeout: 40_000 })
  await expect(
    page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' }),
  ).toBeVisible()
  expect(await storedOrders(page)).toEqual(['confirmado'])
})
