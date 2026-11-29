import { expect, test } from '@playwright/test'
import { addToCart, open, scenario, signIn, users } from './support'

test('skeletons no carregamento lento, erro e recuperação no catálogo @mobile', async ({
  page,
}) => {
  await open(page, '/')
  await scenario(page, 'lento')
  await page.reload()
  const catalog = page.getByRole('region', { name: 'Catálogo' })
  await expect(catalog.locator('ul[aria-busy="true"] .animate-shimmer').first()).toBeVisible()
  await expect(catalog.locator('ul[aria-busy="false"] li').first()).toBeVisible({ timeout: 15_000 })

  await scenario(page, 'erro-servidor')
  await page.reload()
  await expect(catalog.getByRole('alert')).toContainText('Não foi possível carregar os NFTs.')
  await scenario(page, 'padrao')
  await catalog.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(catalog.locator('ul[aria-busy="false"] li').first()).toBeVisible()
})

test('skeleton, erro e nova tentativa no carrinho', async ({ page, isMobile }) => {
  test.skip(isMobile, 'fluxo desktop')
  await open(page, '/')
  await signIn(page, users.ana)
  await addToCart(page, 'nft-001', '1/50')

  await scenario(page, 'lento')
  await open(page, '/carrinho')
  await expect(page.locator('.animate-shimmer').first()).toBeVisible()
  const rows = page.getByRole('list', { name: 'Itens do carrinho' }).first().getByRole('listitem')
  await expect(rows).toHaveCount(1, { timeout: 15_000 })

  await scenario(page, 'erro-servidor')
  await page.reload()
  await expect(page.getByText('Não foi possível carregar o carrinho.').first()).toBeVisible()
  await scenario(page, 'padrao')
  await page.getByRole('button', { name: 'Tentar novamente' }).first().click()
  await expect(rows).toHaveCount(1)
})
