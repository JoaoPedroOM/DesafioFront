import { expect, test } from '@playwright/test'
import { open, signIn, users } from './support'

test.skip(({ isMobile }) => isMobile, 'fluxo desktop')

const pixel = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

test('perfil: validação, conflito da API, avatar e senha', async ({ page }) => {
  await open(page, '/')
  await signIn(page, users.ana)
  await open(page, '/perfil')
  const form = page.locator('form')
  const username = form.getByLabel('Nome de usuário')

  await username.fill('Ana!')
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(username).toHaveAttribute('aria-invalid', 'true')
  await expect(
    form.getByText('Use de 3 a 20 caracteres: letras minúsculas, números ou _.'),
  ).toBeVisible()

  await username.fill('brunolima')
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(form.getByText('Este nome de usuário já está em uso.').first()).toBeVisible()
  await expect(username).toHaveAttribute('aria-invalid', 'true')

  await username.fill('ana_souza')
  await form.getByLabel('Nome de exibição').fill('Ana S. Costa')
  await page.locator('input[type=file]').setInputFiles({
    name: 'avatar.png',
    mimeType: 'image/png',
    buffer: pixel,
  })
  await expect(page.getByAltText('Pré-visualização do avatar')).toBeVisible()
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByText('Alterações salvas.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Conta de Ana S. Costa' })).toBeVisible()

  await form.getByLabel('Senha atual', { exact: true }).fill('errada123')
  await form.getByLabel('Nova senha', { exact: true }).fill('nova12345')
  await form.getByLabel('Confirmar nova senha', { exact: true }).fill('outra1234')
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(form.getByText('As senhas não conferem.')).toBeVisible()
  await form.getByLabel('Confirmar nova senha', { exact: true }).fill('nova12345')
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(form.getByText('Senha atual incorreta.')).toBeVisible()
  await form.getByLabel('Senha atual', { exact: true }).fill(users.ana.password)
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByText('Alterações salvas.')).toBeVisible()

  await page.reload()
  await expect(username).toHaveValue('ana_souza')
  await expect(form.getByLabel('Nome de exibição')).toHaveValue('Ana S. Costa')
  await expect(page.getByAltText('Pré-visualização do avatar')).toBeVisible()
})

test('carteiras: validação e carteiras principal e secundária persistidas', async ({ page }) => {
  await open(page, '/')
  await signIn(page, users.ana)
  await open(page, '/carteiras')
  const principal = page.getByRole('form', { name: 'Carteira principal' })

  await principal.getByLabel('Endereço da carteira').fill('0x123')
  await principal.getByLabel('Código de indicação').fill('ab')
  await principal.getByRole('button', { name: 'Salvar carteira' }).click()
  await expect(
    principal.getByText('Informe um endereço 0x com 40 caracteres hexadecimais.'),
  ).toBeVisible()
  await expect(principal.getByText('Use de 4 a 12 letras ou números.')).toBeVisible()

  await principal
    .getByLabel('Endereço da carteira')
    .fill('0x8ba1f109551bD432803012645Ac136ddd64DBA72')
  await principal.getByLabel('Código de indicação').fill('kurio2026')
  await principal.getByLabel('Apelido da carteira').fill('Cofre principal')
  await principal.getByRole('button', { name: 'Salvar carteira' }).click()
  await expect(principal.getByText('Carteira salva.')).toBeVisible()

  await page.getByLabel('Igual à carteira principal').check()
  const secondary = page.getByRole('form', { name: 'Carteira secundária' })
  await expect(secondary.getByLabel('Apelido da carteira')).toHaveValue('Cofre principal')
  await secondary.getByLabel('Apelido da carteira').fill('Reserva')
  await secondary.getByLabel('Rede').click()
  await page.getByRole('option', { name: 'Polygon' }).click()
  await secondary.getByRole('button', { name: 'Salvar carteira' }).click()
  await expect(secondary.getByText('Carteira salva.')).toBeVisible()

  await page.reload()
  await expect(principal.getByLabel('Apelido da carteira')).toHaveValue('Cofre principal')
  await expect(principal.getByLabel('Código de indicação')).toHaveValue('KURIO2026')
  await expect(secondary.getByLabel('Apelido da carteira')).toHaveValue('Reserva')
  await expect(secondary.getByLabel('Rede')).toContainText('Polygon')
})
