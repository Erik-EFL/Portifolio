import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import { useLanguageStore } from '@/store/language.store'
import { usePageView } from './use-page-view'
import { trackPageView } from './page-view'

// resolveAnalyticsPath continua real: o mapa de rotas é comportamento fonte.
vi.mock('./page-view', async () => {
  const real = await vi.importActual<typeof import('./page-view')>(
    './page-view'
  )

  return {
    ...real,
    trackPageView: vi.fn()
  }
})

const trackMock = vi.mocked(trackPageView)
const navegarRef: { current: (to: string) => void } = { current: () => {} }

const renderHookDePagina = (rota: string) =>
  renderHook(
    () => {
      usePageView()
      navegarRef.current = useNavigate()
    },
    {
      wrapper: ({ children }: PropsWithChildren) => (
        <MemoryRouter initialEntries={[rota]}>{children}</MemoryRouter>
      )
    }
  )

const irPara = (rota: string) => {
  act(() => {
    navegarRef.current(rota)
  })
}

describe('usePageView', () => {
  beforeEach(() => {
    trackMock.mockClear()
    useLanguageStore.setState({ language: 'ptBR' })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('envia um pageview da rota ao montar, com o idioma ativo', () => {
    renderHookDePagina('/about')

    expect(trackMock).toHaveBeenCalledTimes(1)
    expect(trackMock).toHaveBeenCalledWith({
      path: 'about',
      language: 'ptBR'
    })
  })

  it('troca de idioma isolada não é uma visita nova', () => {
    const { rerender } = renderHookDePagina('/')
    expect(trackMock).toHaveBeenCalledTimes(1)
    expect(trackMock).toHaveBeenCalledWith({ path: 'home', language: 'ptBR' })

    act(() => {
      useLanguageStore.getState().changeLanguage('enUS')
    })
    rerender() // re-render sem mudar a rota

    expect(trackMock).toHaveBeenCalledTimes(1)
  })

  it('lê o idioma na hora do acesso: a próxima rota sai com o idioma da vez', () => {
    renderHookDePagina('/')
    expect(trackMock).toHaveBeenCalledTimes(1)

    act(() => {
      useLanguageStore.getState().changeLanguage('enUS')
    })
    irPara('/skills')

    expect(trackMock).toHaveBeenCalledTimes(2)
    expect(trackMock).toHaveBeenLastCalledWith({
      path: 'skills',
      language: 'enUS'
    })
  })

  it('navegar para a mesma rota não repete a contagem', () => {
    renderHookDePagina('/about')
    expect(trackMock).toHaveBeenCalledTimes(1)

    irPara('/about')

    expect(trackMock).toHaveBeenCalledTimes(1)
  })

  it('remontar conta como visita nova (layout remonta a cada carregamento)', () => {
    const primeiro = renderHookDePagina('/about')
    expect(trackMock).toHaveBeenCalledTimes(1)
    primeiro.unmount()

    renderHookDePagina('/about')

    expect(trackMock).toHaveBeenCalledTimes(2)
    expect(trackMock).toHaveBeenLastCalledWith({
      path: 'about',
      language: 'ptBR'
    })
  })

  it('tira o basename do deploy (BASE_URL) antes de resolver a rota', () => {
    vi.stubEnv('BASE_URL', '/Portifolio/')
    renderHookDePagina('/Portifolio/projects')

    expect(trackMock).toHaveBeenCalledTimes(1)
    expect(trackMock).toHaveBeenCalledWith({
      path: 'projects',
      language: 'ptBR'
    })
  })

  it('rotas fora do mapa não são contadas e a contagem volta ao normal', () => {
    renderHookDePagina('/')
    expect(trackMock).toHaveBeenCalledTimes(1)

    irPara('/admin')
    expect(trackMock).toHaveBeenCalledTimes(1)

    irPara('/nao-existe')
    expect(trackMock).toHaveBeenCalledTimes(1)

    irPara('/contacts')
    expect(trackMock).toHaveBeenCalledTimes(2)
    expect(trackMock).toHaveBeenLastCalledWith({
      path: 'contact',
      language: 'ptBR'
    })

    irPara('/about')
    expect(trackMock).toHaveBeenCalledTimes(3)
    expect(trackMock).toHaveBeenLastCalledWith({
      path: 'about',
      language: 'ptBR'
    })
  })
})
