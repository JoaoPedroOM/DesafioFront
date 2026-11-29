import { expect, test } from '@playwright/test'
import { addToCart, loginWithDialog, open, signIn, users } from './support'

test('cadastro, conflito, logout, login e troca de usuário', async ({ page }) => {
  await open(page, '/')
  const header = page.getByRole('banner')

  await header.getByRole('button', { name: 'Entrar' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Criar conta' }).first().click()
  await dialog.getByLabel('Nome de usuário').fill('Carla Teste')
  await dialog.getByLabel('E-mail').fill('carla@kurio.test')
  await dialog.getByLabel('Senha', { exact: true }).fill('senha1234')
  await dialog.getByLabel('Confirmar senha').fill('senha1234')
  await dialog.getByRole('button', { name: 'Criar conta' }).last().click()
  await expect(dialog).toBeHidden()
  await expect(header.getByRole('button', { name: 'Conta de Carla Teste' })).toBeVisible()

  await header.getByRole('button', { name: 'Conta de Carla Teste' }).click()
  await page.getByRole('menuitem', { name: 'Sair' }).click()
  await expect(header.getByRole('button', { name: 'Entrar' })).toBeVisible()

  await header.getByRole('button', { name: 'Entrar' }).click()
  await dialog.getByRole('button', { name: 'Criar conta' }).first().click()
  await dialog.getByLabel('Nome de usuário').fill('Outra Ana')
  await dialog.getByLabel('E-mail').fill(users.ana.email)
  await dialog.getByLabel('Senha', { exact: true }).fill('senha1234')
  await dialog.getByLabel('Confirmar senha').fill('senha1234')
  await dialog.getByRole('button', { name: 'Criar conta' }).last().click()
  await expect(
    dialog.getByText('Este e-mail já está cadastrado. Entre com sua conta.'),
  ).toBeVisible()
  await expect(dialog.getByLabel('E-mail')).toHaveAttribute('aria-invalid', 'true')

  await dialog.getByRole('button', { name: 'Entrar' }).first().click()
  await loginWithDialog(page, users.ana)
  await expect(header.getByRole('button', { name: 'Conta de Ana Souza' })).toBeVisible()
  await addToCart(page, 'nft-001', '1/50')
  await page.reload()
  await expect(header.getByRole('link', { name: 'Carrinho, 1 item' })).toBeVisible()

  await header.getByRole('button', { name: 'Conta de Ana Souza' }).click()
  await page.getByRole('menuitem', { name: 'Sair' }).click()
  await expect(header.getByRole('link', { name: 'Carrinho', exact: true })).toBeVisible()

  await header.getByRole('button', { name: 'Entrar' }).click()
  await loginWithDialog(page, users.bruno)
  await expect(header.getByRole('button', { name: 'Conta de Bruno Lima' })).toBeVisible()
  await expect(header.getByRole('link', { name: 'Carrinho', exact: true })).toBeVisible()
})

test('expiração da sessão com relógio controlado e retorno ao fluxo', async ({ page }) => {
  await page.clock.install()
  await open(page, '/')
  await signIn(page, users.ana)
  await open(page, '/perfil')
  await expect(page.getByRole('heading', { name: 'Perfil do colecionador' })).toBeVisible()

  await page.clock.fastForward('31:00')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('alert')).toHaveText(
    'Sua sessão expirou. Entre novamente para continuar de onde parou.',
  )
  await loginWithDialog(page, users.ana)
  await expect(page).toHaveURL(/\/perfil$/)
  await expect(page.getByRole('heading', { name: 'Perfil do colecionador' })).toBeVisible()
})
