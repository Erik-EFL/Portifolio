import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import ContactPage from './Contact'
import { useLanguage } from '@/store/language.store'

vi.mock('@/store/language.store', () => ({
  useLanguage: vi.fn()
}))

const mockStore = (language: 'ptBR' | 'enUS') => {
  vi.mocked(useLanguage).mockReturnValue({
    language,
    changeLanguage: vi.fn(),
    data: {
      navigation: [
        { name: 'Inicio', link: '/' },
        { name: 'Contato', link: '/contact' }
      ]
    }
  } as never)
}

describe('pages/Contact', () => {
  it('renderiza o bloco de contato em português com as redes sociais', () => {
    mockStore('ptBR')
    renderWithProviders(<ContactPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Onde me encontrar' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Me chama por qualquer uma das redes abaixo.')
    ).toBeInTheDocument()
    //SocialIcons: linkedin, github e instagram
    expect(
      screen.getByRole('link', { name: 'Linkedin Profile' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Github Profile' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Instagram Profile' })
    ).toBeInTheDocument()
  })

  it('troca o idioma para inglês', () => {
    mockStore('enUS')
    renderWithProviders(<ContactPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Where to find me' })
    ).toBeInTheDocument()
  })

  it('aplica as metas da página no idioma ativo', () => {
    mockStore('ptBR')
    renderWithProviders(<ContactPage />)

    expect(document.title).toBe('Contato | Erik Ferreira Lima')
  })
})
