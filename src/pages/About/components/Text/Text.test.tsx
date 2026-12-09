import { describe, expect, it, vi, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import Text from './Text'
import { renderWithProviders, screen } from '@/test/utils'
import type { TLanguage } from '@/@types/portfolio.entity'
import type { IAboutScriptOptions } from '@/services/about-script.service'

const mockUseLanguage = vi.fn()
const mockResolveAboutScripts =
  vi.fn<(texts: string[], options: IAboutScriptOptions) => string[]>()

vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

vi.mock('@/services/about-script.service', () => ({
  resolveAboutScripts: (texts: string[], options: IAboutScriptOptions) =>
    mockResolveAboutScripts(texts, options)
}))

const PARAGRAFOS_PT = [
  'Primeiro parágrafo sobre mim.',
  'Segundo parágrafo sobre mim.'
]
const PARAGRAFOS_EN = ['First paragraph about me.']

const montar = (
  sobre: string[] = PARAGRAFOS_PT,
  language: TLanguage = 'ptBR'
) => {
  mockUseLanguage.mockReturnValue({
    language,
    data: { about: sobre },
    isLoading: false,
    error: null,
    retry: vi.fn(),
    changeLanguage: vi.fn()
  })
  mockResolveAboutScripts.mockImplementation(texts => [...texts])

  return renderWithProviders(<Text />)
}

describe('About / Text', () => {
  it('renderiza um parágrafo por item resolvido dentro da região rotulada', () => {
    const { container } = montar()

    const regiao = screen.getByRole('region', { name: 'Texto sobre mim' })
    expect(regiao).toHaveClass('textAbout')
    expect(container.querySelectorAll('p')).toHaveLength(2)
    expect(
      screen.getByText('Primeiro parágrafo sobre mim.')
    ).toBeInTheDocument()
    expect(screen.getByText('Segundo parágrafo sobre mim.')).toBeInTheDocument()
  })

  it('pede a resolução dos marcadores com o idioma ativo e um Date atual', () => {
    montar()

    expect(mockResolveAboutScripts).toHaveBeenCalledTimes(1)
    expect(mockResolveAboutScripts).toHaveBeenCalledWith(
      PARAGRAFOS_PT,
      expect.objectContaining({ language: 'ptBR', now: expect.any(Date) })
    )
  })

  it('re-resolve os parágrafos quando o idioma muda', () => {
    const view = montar()

    mockUseLanguage.mockReturnValue({
      language: 'enUS',
      data: { about: PARAGRAFOS_EN },
      isLoading: false,
      error: null,
      retry: vi.fn(),
      changeLanguage: vi.fn()
    })

    view.rerender(<Text />)

    const chamadas = mockResolveAboutScripts.mock.calls
    expect(chamadas[chamadas.length - 1]?.[1].language).toBe('enUS')
    expect(screen.getByText('First paragraph about me.')).toBeInTheDocument()
    expect(
      screen.queryByText('Primeiro parágrafo sobre mim.')
    ).not.toBeInTheDocument()
  })

  it('não renderiza parágrafos quando o about está vazio', () => {
    const { container } = montar([])

    expect(
      screen.getByRole('region', { name: 'Texto sobre mim' })
    ).toBeInTheDocument()
    expect(container.querySelectorAll('p')).toHaveLength(0)
  })

  it('re-resolve o texto a cada 60s e para o timer ao desmontar', () => {
    vi.useFakeTimers()
    const view = montar()

    expect(mockResolveAboutScripts).toHaveBeenCalledTimes(1)

    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    expect(mockResolveAboutScripts).toHaveBeenCalledTimes(2)
    const opcoesPrimeira = mockResolveAboutScripts.mock.calls[0]?.[1]
    const opcoesSegunda = mockResolveAboutScripts.mock.calls[1]?.[1]
    expect(opcoesSegunda?.now?.getTime() ?? 0).toBeGreaterThan(
      opcoesPrimeira?.now?.getTime() ?? Number.MAX_SAFE_INTEGER
    )

    view.unmount()

    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    expect(mockResolveAboutScripts).toHaveBeenCalledTimes(2)
  })

  afterEach(() => {
    vi.useRealTimers()
  })
})
