import { expect, test } from '@playwright/test'
import { addToCart, open, signIn, storedOrders, updateNft, users, waitForRealtime } from './support'

test.skip(({ isMobile }) => isMobile, 'fluxo desktop')

test('mudança de preço via Socket.IO no carrinho e no checkout', async ({ page }) => {
  await open(page, '/')
  await signIn(page, users.ana)
  await addToCart(page, 'nft-001', '1/50')
  await open(page, '/carrinho')
  await waitForRealtime(page)
  const summary = page.getByRole('complementary')
  await expect(summary.getByText('1.202 ETH')).toBeVisible()

  await updateNft(page, 'nft-001', { price: '1.50' })
  await expect(
    page
      .getByText(
        'O preço de Emerald Ape #042 mudou de 1.19 ETH para 1.50 ETH. O resumo foi atualizado.',
      )
      .filter({ visible: true }),
  ).toBeVisible()
  await expect(summary.getByText('1.512 ETH')).toBeVisible()
  await page.getByRole('button', { name: 'Entendi' }).filter({ visible: true }).click()

  await summary.getByRole('link', { name: 'Conectar e finalizar' }).click()
  const checkout = page.getByRole('complementary')
  await checkout.getByRole('button', { name: /MetaMask/ }).click()
  await expect(checkout.getByText('MetaMask conectada.')).toBeVisible()
  await checkout.getByRole('button', { name: 'Confirmar compra' }).click()
  const dialog = page.getByRole('dialog', { name: 'Revisar pedido' })
  await expect(dialog.getByRole('button', { name: 'Pagar 1.512 ETH' })).toBeVisible()

  await updateNft(page, 'nft-001', { available: 0, edition: '1/50' })
  await expect(
    dialog.getByText(
      'Um item não tem mais a quantidade escolhida. Revise o carrinho antes de pagar.',
    ),
  ).toBeVisible()
  await expect(dialog.getByRole('button', { name: /^Pagar/ })).toBeDisabled()

  await updateNft(page, 'nft-001', { available: 23, edition: '1/50', price: '1.60' })
  await expect(dialog.getByRole('button', { name: 'Confirmar novo total' })).toBeVisible()
  await expect(
    dialog.getByText(/Os valores mudaram desde a revisão: o total agora é 1.612 ETH/),
  ).toBeVisible()
  expect(await storedOrders(page)).toEqual([])

  await dialog.getByRole('button', { name: 'Confirmar novo total' }).click()
  await dialog.getByRole('button', { name: 'Pagar 1.612 ETH' }).click()
  await expect(page).toHaveURL(/\/pedidos\/ped-/)
  await expect(page.getByRole('list', { name: 'NFTs comprados' })).toContainText('1.60 ETH')
})
