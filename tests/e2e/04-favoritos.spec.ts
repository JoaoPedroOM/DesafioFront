import { expect, test } from '@playwright/test'
import { open, scenario, signIn, users } from './support'

test('favoritar, falha da mutation com rollback e recuperação', async ({ page }) => {
  await open(page, '/')
  await signIn(page, users.ana)
  await open(page, '/mercado/nft-001')
  const favorite = page.getByRole('button', { name: 'Favoritar', exact: true })
  await expect(page.getByRole('button', { name: 'Conta de Ana Souza' })).toBeVisible()

  await expect(favorite).toHaveAttribute('aria-pressed', 'false')
  const saved = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/favorites') && response.request().method() === 'POST',
  )
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await saved
  await page.reload()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')

  await scenario(page, 'falha-favoritos')
  await favorite.click()
  await expect(
    page
      .getByRole('alert')
      .filter({ hasText: 'Não foi possível atualizar seus favoritos' })
      .first(),
  ).toBeAttached()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')

  await scenario(page, 'padrao')
  const removed = page.waitForResponse(
    (response) =>
      response.url().includes('/api/favorites/') && response.request().method() === 'DELETE',
  )
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'false')
  await removed
  await page.reload()
  await expect(favorite).toHaveAttribute('aria-pressed', 'false')
})
