import { expect, test, type Page } from '@playwright/test'
import { addToCart, open, signIn, users } from './support'

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() =>
    Array.from(document.images)
      .filter(
        (image) =>
          image.checkVisibility() &&
          (image.loading !== 'lazy' || image.getBoundingClientRect().top < innerHeight),
      )
      .every((image) => image.complete),
  )
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await expect(page.locator('.animate-shimmer')).toHaveCount(0)
}

test('regressão visual: início @mobile', async ({ page }) => {
  await open(page, '/')
  await expect(page.locator('ul[aria-busy="false"] li').first()).toBeVisible()
  await settle(page)
  await expect(page).toHaveScreenshot('inicio.png')
})

test('regressão visual: detalhe do NFT @mobile', async ({ page }) => {
  await open(page, '/mercado/nft-001')
  await expect(page.getByRole('heading', { level: 1, name: 'Emerald Ape #042' })).toBeVisible()
  await settle(page)
  await expect(page).toHaveScreenshot('detalhe.png')
})

test('regressão visual: carrinho @mobile', async ({ page }) => {
  await open(page, '/')
  await signIn(page, users.ana)
  await addToCart(page, 'nft-001', '1/50', 2)
  await open(page, '/carrinho')
  await expect(page.getByText('Emerald Ape #042').filter({ visible: true }).first()).toBeVisible()
  await settle(page)
  await expect(page).toHaveScreenshot('carrinho.png')
})

test('regressão visual: pagamento @mobile', async ({ page }) => {
  await open(page, '/')
  await signIn(page, users.ana)
  await addToCart(page, 'nft-001', '1/50', 2)
  await open(page, '/pagamento')
  await expect(
    page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }),
  ).toBeVisible()
  await settle(page)
  await expect(page).toHaveScreenshot('pagamento.png')
})
