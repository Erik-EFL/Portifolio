import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import Logo from './Logo'

describe('components/Header/Logo', () => {
  it('o logo é uma imagem com o nome acessível ERIK-FL', () => {
    renderWithProviders(<Logo />)

    const logo = screen.getByRole('img', { name: 'ERIK-FL' })
    expect(logo).toBeInTheDocument()
    expect(logo.tagName).toBe('svg')
    expect(logo).toHaveAttribute('aria-label', 'ERIK-FL')
  })

  it('o svg carrega o <title> nativo com o mesmo rótulo', () => {
    const { container } = renderWithProviders(<Logo />)

    expect(container.querySelector('svg title')).toHaveTextContent('ERIK-FL')
  })

  it('o svg fica dentro do bloco .logo do header', () => {
    const { container } = renderWithProviders(<Logo />)

    expect(container.querySelector('.logo svg')).not.toBeNull()
  })
})
