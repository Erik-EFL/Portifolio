import { fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import { ThemeProvider } from '@/context/theme.context'
import Header from './Header'

const mockUseLanguage = vi.fn()
vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

const navegacaoPt = [
  { name: 'Inicio', link: '/' },
  { name: 'Sobre', link: '/about' },
  { name: 'Projetos', link: '/projects' },
  { name: 'Habilidades', link: '/skills' },
  { name: 'Contato', link: '/contact' }
]

const navegacaoEn = [
  { name: 'Home', link: '/' },
  { name: 'About', link: '/about' },
  { name: 'Projects', link: '/projects' },
  { name: 'Skills', link: '/skills' },
  { name: 'Contact', link: '/contact' }
]

const retornarIdioma = (navigation: { name: string; link: string }[]) => {
  mockUseLanguage.mockReturnValue({
    language: 'ptBR',
    changeLanguage: vi.fn(),
    data: { navigation }
  })
}

describe('components/Header', () => {
  it('o banner reúne logo, navegação, redes sociais e toggle de tema', () => {
    retornarIdioma(navegacaoPt)
    const { container } = renderWithProviders(
      <ThemeProvider>
        <Header toggleTheme={vi.fn()} />
      </ThemeProvider>
    )

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(container.querySelector('header .logo svg')).not.toBeNull()
    expect(container.querySelector('.navMenu')).not.toBeNull()
    expect(screen.getAllByRole('link', { name: /Profile$/ })).toHaveLength(3)
    expect(
      container.querySelector('input[name="check-box-change-Theme-color"]')
    ).not.toBeNull()
  })

  it('os links do menu vêm do idioma ativo', () => {
    retornarIdioma(navegacaoPt)
    renderWithProviders(
      <ThemeProvider>
        <Header toggleTheme={vi.fn()} />
      </ThemeProvider>
    )

    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sobre' })).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Habilidades' })
    ).toBeInTheDocument()
    // o item de contato nunca é link de rota
    expect(screen.queryByRole('link', { name: 'Contato' })).toBeNull()
  })

  it('trocar o idioma troca os rótulos do menu no header', () => {
    retornarIdioma(navegacaoPt)
    const { rerender } = renderWithProviders(
      <ThemeProvider>
        <Header toggleTheme={vi.fn()} />
      </ThemeProvider>
    )

    expect(screen.getByRole('link', { name: 'Sobre' })).toBeInTheDocument()

    mockUseLanguage.mockReturnValue({
      language: 'enUS',
      changeLanguage: vi.fn(),
      data: { navigation: navegacaoEn }
    })
    rerender(
      <ThemeProvider>
        <Header toggleTheme={vi.fn()} />
      </ThemeProvider>
    )

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sobre' })).toBeNull()
  })

  it('o toggle de tema do header repassa o callback recebido', () => {
    const alternarTema = vi.fn()
    retornarIdioma(navegacaoPt)
    const { container } = renderWithProviders(
      <ThemeProvider>
        <Header toggleTheme={alternarTema} />
      </ThemeProvider>
    )

    const checkboxTema = container.querySelector<HTMLInputElement>(
      'input[name="check-box-change-Theme-color"]'
    )
    // pode ficar fora da árvore acessível por media query do layout do header
    fireEvent.click(checkboxTema!)

    expect(alternarTema).toHaveBeenCalledTimes(1)
  })
})
