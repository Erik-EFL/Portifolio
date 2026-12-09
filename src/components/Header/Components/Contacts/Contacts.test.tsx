import { describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen, within } from '@/test/utils'
import Contacts from './Contacts'

describe('components/Header/Contacts', () => {
  it('o botão de contatos começa fechado: aria-expanded false e classe is-closed', () => {
    renderWithProviders(<Contacts label='Contato' />)

    const botao = screen.getByRole('button', { name: 'Contato' })
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(botao).toHaveClass('is-closed', 'menu')
  })

  it('clicar abre o bloco com as redes sociais', async () => {
    const usuario = userEvent.setup()
    const { container } = renderWithProviders(<Contacts label='Contato' />)

    await usuario.click(screen.getByRole('button', { name: 'Contato' }))

    const botao = screen.getByRole('button', { name: 'Contato' })
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    expect(botao).toHaveClass('is-open')

    const redes = container.querySelector('.contacts.is-open')
    expect(redes).not.toBeNull()
    expect(within(redes as HTMLElement).getAllByRole('link')).toHaveLength(3)
    expect(
      within(redes as HTMLElement).getByRole('link', {
        name: 'Linkedin Profile'
      })
    ).toHaveAttribute('href', 'https://www.linkedin.com/in/erikferreiralima/')
  })

  it('clicar de novo fecha: aria-expanded volta a false', async () => {
    const usuario = userEvent.setup()
    const { container } = renderWithProviders(<Contacts label='Contato' />)

    await usuario.click(screen.getByRole('button', { name: 'Contato' }))
    await usuario.click(screen.getByRole('button', { name: 'Contato' }))

    const botao = screen.getByRole('button', { name: 'Contato' })
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(botao).toHaveClass('is-closed')
    expect(container.querySelector('.contacts.is-open')).toBeNull()
  })

  it('com o menu fechado as redes sociais ficam fora da árvore acessível', () => {
    renderWithProviders(<Contacts label='Contato' />)

    // fechado, o bloco .contacts ganha display:none via CSS e o RTL não
    // encontra os links por papel; a checagem por DOM garante que existem
    expect(screen.queryByRole('link', { name: 'Github Profile' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Instagram Profile' })).toBeNull()
  })
})
