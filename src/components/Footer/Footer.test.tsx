import { fireEvent } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@/test/utils'
import Footer from './Footer'

const mockUseLanguage = vi.fn()
vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

const mockUseCountryInfo = vi.fn()
vi.mock('use-country-info', () => ({
  useCountryInfo: () => mockUseCountryInfo()
}))

beforeEach(() => {
  // bandeiras do toggle de idioma (nenhuma em teste; só não pode estourar)
  mockUseCountryInfo.mockReturnValue({ countryflags: [] })
})

const retornarIdioma = (language: 'ptBR' | 'enUS', copyright: string) => {
  const changeLanguage = vi.fn()
  mockUseLanguage.mockReturnValue({
    language,
    changeLanguage,
    data: { footerCopyright: [{ copyright }] }
  })
  return changeLanguage
}

describe('components/Footer', () => {
  it('mostra o <footer> com o copyright do idioma ativo', () => {
    retornarIdioma('ptBR', '© 2026 Erik Ferreira Lima')
    const { container } = renderWithProviders(<Footer toggleTheme={vi.fn()} />)

    const rodape = screen.getByRole('contentinfo')
    expect(rodape).toContainElement(container.querySelector('p'))
    expect(screen.getByText('© 2026 Erik Ferreira Lima')).toBeInTheDocument()
  })

  it('troca o texto quando o idioma muda (i18n vem do useLanguage)', () => {
    retornarIdioma('ptBR', '© 2026 Erik Ferreira Lima')
    const { rerender } = renderWithProviders(<Footer toggleTheme={vi.fn()} />)

    expect(screen.getByText('© 2026 Erik Ferreira Lima')).toBeInTheDocument()

    retornarIdioma('enUS', '© 2026 Erik Ferreira Lima. All rights reserved.')
    rerender(<Footer toggleTheme={vi.fn()} />)

    expect(
      screen.getByText('© 2026 Erik Ferreira Lima. All rights reserved.')
    ).toBeInTheDocument()
    expect(
      screen.queryByText('© 2026 Erik Ferreira Lima')
    ).not.toBeInTheDocument()
  })

  it('footerCopyright vazio não quebra: parágrafo fica sem texto', () => {
    mockUseLanguage.mockReturnValue({
      language: 'ptBR',
      changeLanguage: vi.fn(),
      data: { footerCopyright: [] }
    })
    const { container } = renderWithProviders(<Footer toggleTheme={vi.fn()} />)

    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    const paragrafo = container.querySelector('p')
    expect(paragrafo).toBeEmptyDOMElement()
  })

  it('renderiza os dois toggles: idioma e tema', () => {
    retornarIdioma('ptBR', '© 2026')
    const { container } = renderWithProviders(<Footer toggleTheme={vi.fn()} />)

    expect(
      screen.getByRole('checkbox', { name: 'pt-BR / en-US' })
    ).toBeInTheDocument()

    // O toggle de tema do footer fica display:none acima de 935px (o Header
    // assume); o jsdom tem viewport fixo em 1024px e não reavalia media query,
    // então o RTL o exclui do role query — a busca é por DOM.
    const checkboxTema = container.querySelector<HTMLInputElement>(
      'input[name="check-box-change-Theme-color"]'
    )
    expect(checkboxTema).toBeInTheDocument()
    expect(checkboxTema).toHaveAttribute(
      'aria-label',
      'check-box-change-Theme-color'
    )
    expect(checkboxTema).toHaveAttribute('id', 'change-Theme-color-2')
  })

  it('o checkbox do tema repassa o callback toggleTheme', () => {
    const alternarTema = vi.fn()
    retornarIdioma('ptBR', '© 2026')
    const { container } = renderWithProviders(
      <Footer toggleTheme={alternarTema} />
    )

    const checkboxTema = container.querySelector<HTMLInputElement>(
      'input[name="check-box-change-Theme-color"]'
    ) as HTMLInputElement
    // display:none no viewport jsdom: fire event em vez de userEvent
    fireEvent.click(checkboxTema)

    expect(alternarTema).toHaveBeenCalledTimes(1)
  })

  it('o checkbox de idioma chama changeLanguage para o outro idioma', async () => {
    const usuario = userEvent.setup()
    const alternarIdioma = retornarIdioma('ptBR', '© 2026')
    renderWithProviders(<Footer toggleTheme={vi.fn()} />)

    await usuario.click(screen.getByRole('checkbox', { name: 'pt-BR / en-US' }))

    expect(alternarIdioma).toHaveBeenCalledWith('enUS')
  })
})
