import { expect, test } from '@playwright/test'
import { open } from './support'

const prices = async (page: import('@playwright/test').Page) => {
  const texts = await page
    .getByRole('region', { name: 'Catálogo' })
    .locator('ul[aria-busy] li h3 + p > span:first-child')
    .allInnerTexts()
  return texts.map((text) => Number(text.replace(' ETH', '')))
}

test('busca, filtros combinados, ordenação, paginação e histórico', async ({ page }) => {
  await open(page, '/')
  const catalog = page.getByRole('region', { name: 'Catálogo' })
  const filters = catalog.getByRole('complementary', { name: 'Filtros' })
  await expect(catalog.getByText('36 NFTs encontrados')).toBeAttached()

  await catalog.getByRole('button', { name: 'Página 2' }).click()
  await expect(page).toHaveURL(/pagina=2/)
  await expect(catalog.getByRole('button', { name: 'Página 2' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await filters.getByRole('button', { name: /^Arte digital/ }).click()
  await expect(page).toHaveURL(/colecoes=arte-digital/)
  await expect(page).not.toHaveURL(/pagina=/)
  await filters.getByRole('button', { name: /^Ethereum/ }).click()
  await expect(page).toHaveURL(/redes=ethereum/)
  await expect(filters.getByRole('button', { name: /^Arte digital/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await catalog.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Menor preço' }).click()
  await expect(page).toHaveURL(/ordem=menor-preco/)
  await expect(catalog.locator('ul[aria-busy]')).toHaveAttribute('aria-busy', 'false')
  const sorted = await prices(page)
  expect(sorted.length).toBeGreaterThan(0)
  expect(sorted).toEqual([...sorted].sort((a, b) => a - b))

  await page.getByRole('searchbox').first().fill('Ape')
  await expect(page).toHaveURL(/busca=Ape/)
  await expect(catalog.locator('ul[aria-busy]')).toHaveAttribute('aria-busy', 'false')
  await expect(catalog.locator('ul[aria-busy] li h3').first()).toContainText('Ape')
  const filteredNames = await catalog.locator('ul[aria-busy] li h3').allInnerTexts()
  expect(filteredNames.every((name) => name.includes('Ape'))).toBe(true)

  await page.goBack()
  await expect(page).not.toHaveURL(/busca=|ordem=/)
  await expect(page).toHaveURL(/redes=ethereum/)
  await expect(filters.getByRole('button', { name: /^Ethereum/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.goBack()
  await expect(page).not.toHaveURL(/redes=/)
  await expect(filters.getByRole('button', { name: /^Ethereum/ })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await page.goForward()
  await page.goForward()
  await expect(page).toHaveURL(/busca=Ape/)
  await expect(page).toHaveURL(/ordem=menor-preco/)

  await page.reload()
  await expect(filters.getByRole('button', { name: /^Arte digital/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('searchbox').first()).toHaveValue('Ape')
})
