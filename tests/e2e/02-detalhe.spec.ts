import { expect, test } from '@playwright/test'
import { open } from './support'

test('acesso direto ao detalhe e recurso inexistente @mobile', async ({ page }) => {
  await open(page, '/mercado/nft-001')
  await expect(page.getByRole('heading', { level: 1, name: 'Emerald Ape #042' })).toBeVisible()
  await expect(page.getByText('1.19 ETH').filter({ visible: true }).first()).toBeVisible()

  await open(page, '/mercado/nft-inexistente')
  await expect(page.getByText('NFT não encontrado')).toBeVisible()
  await expect(page.getByRole('link', { name: /Voltar|Explorar|Início/ }).first()).toBeVisible()
})
