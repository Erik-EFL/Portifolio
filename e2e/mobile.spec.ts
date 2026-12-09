import { expect, test } from '@playwright/test'
import { stubAdminApi } from './fixtures'

test.beforeEach(async ({ page }) => {
  await stubAdminApi(page)
})

test.describe('navegação inferior (mobile)', () => {
  test('a barra inferior existe só no mobile e navega por ela', async ({
    page,
    isMobile
  }) => {
    await page.goto('/')

    const barra = page.getByRole('navigation', { name: 'Navegação principal' })

    if (!isMobile) {
      // No desktop a navegação é o menu do topo: a barra fica fora da árvore.
      await expect(barra).toBeHidden()
      return
    }

    await expect(barra).toBeVisible()
    // 5 links: início, sobre, habilidades, projetos e contato (o botão de
    // tema não conta — é button, não link).
    await expect(barra.getByRole('link')).toHaveCount(5)

    await barra.getByRole('link', { name: 'Habilidades' }).click()

    await expect(page).toHaveURL(/\/skills$/)
    await expect(barra.getByRole('link', { name: 'Habilidades' })).toHaveClass(
      /active/
    )
  })

  test('o menu do topo só aparece no desktop', async ({ page, isMobile }) => {
    await page.goto('/')

    const menuTopo = page.locator('.navMenu')

    if (isMobile) {
      await expect(menuTopo).toBeHidden()
      return
    }

    await expect(menuTopo).toBeVisible()
  })

  test('não cria scroll horizontal', async ({ page }) => {
    // Sem skip: o excesso de largura é um defeito em qualquer dispositivo.
    await page.goto('/skills')

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    )
    expect(overflow).toBe(false)
  })
})
