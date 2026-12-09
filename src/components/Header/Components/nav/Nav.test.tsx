import { describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@/test/utils'
import Nav from './Nav'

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

const retornarNavegacao = (navigation: { name: string; link: string }[]) => {
  mockUseLanguage.mockReturnValue({
    language: 'ptBR',
    changeLanguage: vi.fn(),
    data: { navigation }
  })
}

describe('components/Header/Nav', () => {
  it('lista os links do idioma ativo apontando para as rotas deles', () => {
    retornarNavegacao(navegacaoPt)
    const { container } = renderWithProviders(<Nav />, { route: '/about' })

    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute(
      'href',
      '/'
    )
    expect(screen.getByRole('link', { name: 'Sobre' })).toHaveAttribute(
      'href',
      '/about'
    )
    expect(screen.getByRole('link', { name: 'Projetos' })).toHaveAttribute(
      'href',
      '/projects'
    )
    expect(screen.getByRole('link', { name: 'Habilidades' })).toHaveAttribute(
      'href',
      '/skills'
    )
    // os 4 links de rota + 3 redes sociais do bloco de contatos
    expect(container.querySelectorAll('a')).toHaveLength(7)
  })

  it('o item de contato não é uma rota: /contact não existe como <a> e vira o botão do menu', () => {
    retornarNavegacao(navegacaoPt)
    const { container } = renderWithProviders(<Nav />)

    expect(container.querySelector('a[href="/contact"]')).toBeNull()
    const botaoContato = container.querySelector('button.menu')
    expect(botaoContato).not.toBeNull()
    expect(botaoContato).toHaveTextContent('Contato')
  })

  it('o link da rota ativa fica marcado: aria-current e classe active', () => {
    retornarNavegacao(navegacaoPt)
    renderWithProviders(<Nav />, { route: '/about' })

    const sobre = screen.getByRole('link', { name: 'Sobre' })
    expect(sobre).toHaveAttribute('aria-current', 'page')
    expect(sobre).toHaveClass('active')

    const inicio = screen.getByRole('link', { name: 'Inicio' })
    expect(inicio).toHaveClass('inactive')
    expect(inicio).not.toHaveAttribute('aria-current')
  })

  it('clicar em um link navega para a rota dele e troca o link marcado', async () => {
    const usuario = userEvent.setup()
    retornarNavegacao(navegacaoPt)
    renderWithProviders(<Nav />, { route: '/about' })

    expect(screen.getByRole('link', { name: 'Projetos' })).not.toHaveAttribute(
      'aria-current'
    )
    await usuario.click(screen.getByRole('link', { name: 'Projetos' }))

    expect(screen.getByRole('link', { name: 'Projetos' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(screen.getByRole('link', { name: 'Sobre' })).not.toHaveAttribute(
      'aria-current'
    )
  })

  it('trocar o idioma troca os rótulos dos links e do botão de contato', () => {
    retornarNavegacao(navegacaoPt)
    const { rerender, container } = renderWithProviders(<Nav />)

    expect(screen.getByRole('link', { name: 'Sobre' })).toBeInTheDocument()

    mockUseLanguage.mockReturnValue({
      language: 'enUS',
      changeLanguage: vi.fn(),
      data: { navigation: navegacaoEn }
    })
    rerender(<Nav />)

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Projects' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sobre' })).toBeNull()
    expect(container.querySelector('button.menu')).toHaveTextContent('Contact')
  })

  it('sem item de contato na navegação, o botão usa o rótulo padrão', () => {
    retornarNavegacao([
      { name: 'Inicio', link: '/' },
      { name: 'Sobre', link: '/about' }
    ])
    const { container } = renderWithProviders(<Nav />)

    expect(container.querySelector('button.menu')).toHaveTextContent('Contato')
  })
})
