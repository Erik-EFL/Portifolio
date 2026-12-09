import { describe, expect, it, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@/test/utils'
import Toggle from './Toggle'

const mockUseLanguage = vi.fn()
vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

const mockUseCountryInfo = vi.fn()
vi.mock('use-country-info', () => ({
  useCountryInfo: () => mockUseCountryInfo()
}))

const bandeiras = [
  { name: { common: 'Brazil' }, flags: { svg: 'https://flagcdn.com/br.svg' } },
  {
    name: { common: 'United States' },
    flags: { svg: 'https://flagcdn.com/us.svg' }
  }
]

const retornarIdioma = (language: 'ptBR' | 'enUS') => {
  const changeLanguage = vi.fn()
  mockUseLanguage.mockReturnValue({
    language,
    changeLanguage,
    data: {}
  })
  return changeLanguage
}

describe('components/Toggle/Language', () => {
  // o componente só faz find nas bandeiras: nenhuma precisa ser real,
  // mas as entradas devem ter name.common e flags.svg como ele espera
  beforeEach(() => {
    mockUseCountryInfo.mockReturnValue({ countryflags: bandeiras })
  })

  it('o checkbox carrega o rótulo acessível pt-BR / en-US', () => {
    retornarIdioma('ptBR')
    renderWithProviders(<Toggle />)

    expect(
      screen.getByRole('checkbox', { name: 'pt-BR / en-US' })
    ).toBeInTheDocument()
  })

  it('o checkbox vem desmarcado em ptBR e marcado em enUS', () => {
    retornarIdioma('ptBR')
    const { rerender } = renderWithProviders(<Toggle />)

    expect(
      screen.getByRole('checkbox', { name: 'pt-BR / en-US' })
    ).not.toBeChecked()

    retornarIdioma('enUS')
    rerender(<Toggle />)

    expect(
      screen.getByRole('checkbox', { name: 'pt-BR / en-US' })
    ).toBeChecked()
  })

  it('em ptBR, clicar pede a troca para enUS', async () => {
    const usuario = userEvent.setup()
    const alternarIdioma = retornarIdioma('ptBR')
    renderWithProviders(<Toggle />)

    await usuario.click(screen.getByRole('checkbox', { name: 'pt-BR / en-US' }))

    expect(alternarIdioma).toHaveBeenCalledTimes(1)
    expect(alternarIdioma).toHaveBeenCalledWith('enUS')
  })

  it('em enUS, clicar pede a troca para ptBR', async () => {
    const usuario = userEvent.setup()
    const alternarIdioma = retornarIdioma('enUS')
    renderWithProviders(<Toggle />)

    await usuario.click(screen.getByRole('checkbox', { name: 'pt-BR / en-US' }))

    expect(alternarIdioma).toHaveBeenCalledWith('ptBR')
  })

  it('mostra as bandeiras com src do país e texto alternativo', () => {
    retornarIdioma('ptBR')
    renderWithProviders(<Toggle />)

    expect(screen.getByAltText('imagem de bandeira do brasil')).toHaveAttribute(
      'src',
      'https://flagcdn.com/br.svg'
    )
    expect(
      screen.getByAltText('imagem de bandeira dos estados unidos')
    ).toHaveAttribute('src', 'https://flagcdn.com/us.svg')
  })
})
