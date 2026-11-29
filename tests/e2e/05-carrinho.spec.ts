import { expect, test } from '@playwright/test'
import { loginWithDialog, open, users } from './support'

test('quantidades, remoção, cupom e persistência após refresh e login', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'fluxo desktop')
  await open(page, '/mercado/nft-001')
  await page
    .getByRole('main')
    .getByRole('group', { name: 'Quantidade' })
    .first()
    .getByRole('button', { name: 'Aumentar quantidade' })
    .click()
  await page.getByRole('button', { name: 'COMPRAR' }).click()
  await expect(page).toHaveURL(/\/carrinho$/)

  const rows = page.getByRole('list', { name: 'Itens do carrinho' }).first().getByRole('listitem')
  const summary = page.getByRole('complementary')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('2.38 ETH')

  await rows.first().getByRole('button', { name: 'Aumentar quantidade' }).click()
  await expect(rows.first()).toContainText('3.57 ETH')
  await expect(summary.getByText('3.582 ETH')).toBeVisible()

  const code = summary.getByLabel('Código promocional')
  await code.fill('INVALIDO')
  await summary.getByRole('button', { name: 'Aplicar' }).click()
  await expect(summary.getByText('Cupom inválido.')).toBeVisible()
  await expect(code).toHaveAttribute('aria-invalid', 'true')
  await code.fill('LANCAMENTO20')
  await summary.getByRole('button', { name: 'Aplicar' }).click()
  await expect(summary.getByText('Este cupom expirou.')).toBeVisible()
  await code.fill('KURIO10')
  await summary.getByRole('button', { name: 'Aplicar' }).click()
  await expect(summary.getByText('Cupom KURIO10 aplicado: 10% de desconto.')).toBeVisible()
  await expect(summary.getByText('3.225 ETH')).toBeVisible()

  await page.reload()
  await expect(rows).toHaveCount(1)
  await expect(summary.getByText('Cupom KURIO10 aplicado: 10% de desconto.')).toBeVisible()

  await open(page, '/mercado/nft-002')
  await page.getByRole('button', { name: 'COMPRAR' }).click()
  await expect(rows).toHaveCount(2)
  await rows
    .nth(1)
    .getByRole('button', { name: /^Remover/ })
    .click()
  await expect(rows).toHaveCount(1)

  await page.getByRole('banner').getByRole('button', { name: 'Entrar' }).click()
  await loginWithDialog(page, users.ana)
  await page.reload()
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('Emerald Ape #042')
  await expect(rows.first().getByRole('status')).toHaveText('3')
})

test('carrinho mobile: adicionar, diminuir e remover na quantidade 1 @mobile', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'fluxo mobile')
  await open(page, '/mercado/nft-003')
  await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: 'Adicionado ao carrinho.' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Comprar NFT' }).click()
  await expect(page).toHaveURL(/\/carrinho$/)

  const item = page.getByRole('list', { name: 'Itens do carrinho' }).last().getByRole('listitem')
  await expect(item.getByRole('status')).toHaveText('2')
  await item.getByRole('button', { name: 'Diminuir quantidade' }).click()
  await expect(item.getByRole('status')).toHaveText('1')
  await page.reload()
  await expect(item.getByRole('status')).toHaveText('1')
  await item.getByRole('button', { name: /^Remover/ }).click()
  await expect(page.getByText('Seu carrinho está vazio.').last()).toBeVisible()
})
