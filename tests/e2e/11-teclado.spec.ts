import { expect, test } from '@playwright/test'
import { addToCart, open, signIn, users } from './support'

test.skip(({ isMobile }) => isMobile, 'fluxo desktop')

test('link para pular ao conteúdo e validação do login pelo teclado', async ({ page }) => {
  await open(page, '/')
  await expect(page.getByRole('banner').getByRole('button', { name: 'Entrar' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main#conteudo')).toBeFocused()

  const entrar = page.getByRole('banner').getByRole('button', { name: 'Entrar' })
  await entrar.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('E-mail')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog.getByLabel('E-mail')).toHaveAttribute('aria-invalid', 'true')
  await expect(dialog.getByText('Informe um e-mail válido.')).toBeVisible()
  await expect(dialog.getByText('Informe sua senha.')).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(entrar).toBeFocused()
})

test('pagamento pelo teclado com foco preso no modal e devolvido ao fechar', async ({ page }) => {
  await open(page, '/')
  await signIn(page, users.ana)
  await addToCart(page, 'nft-001', '1/50')
  await open(page, '/pagamento')
  const summary = page.getByRole('complementary')

  const address = page.getByLabel('Endereço da carteira')
  await address.fill('')
  await summary.getByRole('button', { name: 'Confirmar compra' }).focus()
  await page.keyboard.press('Enter')
  await expect(address).toHaveAttribute('aria-invalid', 'true')
  await address.fill('0x8ba1f109551bD432803012645Ac136ddd64DBA72')

  const metamask = summary.getByRole('button', { name: /MetaMask/ })
  await metamask.focus()
  await page.keyboard.press('Enter')
  await expect(metamask).toHaveAttribute('aria-pressed', 'true')
  await expect(summary.getByText('MetaMask conectada.')).toBeVisible()

  const confirm = summary.getByRole('button', { name: 'Confirmar compra' })
  await confirm.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Revisar pedido' })
  await expect(dialog).toBeVisible()
  for (let index = 0; index < 6; index += 1) {
    await page.keyboard.press('Tab')
    expect(
      await page.evaluate(() => Boolean(document.activeElement?.closest('[role=dialog]'))),
    ).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(confirm).toBeFocused()
})
