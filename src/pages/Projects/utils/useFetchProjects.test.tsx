import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import useFetchProjects, { parseProjects } from './useFetchProjects'

const criarWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

const repositorio = (overrides: Record<string, unknown>) => ({
  id: 1,
  name: 'repo',
  description: 'desc',
  html_url: 'https://github.com/Erik-EFL/repo',
  homepage: null,
  fork: false,
  visibility: 'public',
  language: 'TypeScript',
  ...overrides
})

describe('parseProjects', () => {
  it('descarta repositórios com formato inesperado e mantém os válidos', () => {
    const projeto = repositorio({ id: 7, name: 'Valido' })

    const resultado = parseProjects([
      projeto,
      null,
      'texto',
      { id: 8, name: 'SemHtmlUrl', fork: false },
      { ...projeto, id: '9' },
      { ...projeto, id: 10, fork: 'sim' }
    ])

    expect(resultado).toHaveLength(1)
    expect(resultado[0]).toMatchObject({ id: 7, name: 'Valido' })
  })

  it('normaliza homepage sem scheme para URL absoluta (href navegável)', () => {
    const resultado = parseProjects([
      repositorio({
        id: 1,
        name: 'SemScheme',
        homepage: 'querybox.vercel.app'
      }),
      repositorio({
        id: 2,
        name: 'ComScheme',
        homepage: 'https://caveman.so/'
      }),
      repositorio({ id: 3, name: 'ComEspaço', homepage: '  winehackathon  ' }),
      repositorio({ id: 4, name: 'Vazia', homepage: '   ' }),
      repositorio({ id: 5, name: 'Nula', homepage: null })
    ])

    expect(resultado[0].homepage).toBe('https://querybox.vercel.app')
    expect(resultado[1].homepage).toBe('https://caveman.so/')
    expect(resultado[2].homepage).toBe('https://winehackathon')
    expect(resultado[3].homepage).toBeNull()
    expect(resultado[4].homepage).toBeNull()
  })

  it('falha alto quando o payload não é uma lista', () => {
    expect(() => parseProjects({ message: 'API rate limit exceeded' })).toThrow(
      /não devolveu uma lista/
    )
    expect(() => parseProjects(null)).toThrow(/não devolveu uma lista/)
  })
})

describe('useFetchProjects', () => {
  it('remove forks e repositórios fora do portfólio', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          repositorio({ id: 1, name: 'AppDelivery' }),
          repositorio({ id: 2, name: 'fork-de-alguem', fork: true }),
          repositorio({ id: 3, name: 'Query-box-Game' })
        ]
      })
    )

    const { result } = renderHook(() => useFetchProjects(), {
      wrapper: criarWrapper()
    })

    await waitFor(() => expect(result.current.projects).toHaveLength(1))
    expect(result.current.projects[0].name).toBe('Query-box-Game')
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('expõe erro e para de carregar quando a API do GitHub falha', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue({ ok: false, status: 403, json: async () => [] })
    )

    const { result } = renderHook(() => useFetchProjects(), {
      wrapper: criarWrapper()
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.isLoading).toBe(false)
    expect(result.current.projects).toEqual([])
  })

  it('usa a última lista salva quando a API falha (rate limit)', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue({ ok: false, status: 403, json: async () => [] })
    )
    window.localStorage.setItem(
      'portfolio-projects',
      JSON.stringify({
        savedAt: Date.now(),
        projects: [repositorio({ id: 42, name: 'Do cache' })]
      })
    )

    const { result } = renderHook(() => useFetchProjects(), {
      wrapper: criarWrapper()
    })

    // a busca falha em segundo plano; o cache segura a tela
    await waitFor(() => expect(result.current.isStale).toBe(true))
    expect(result.current.error).toBeNull()
    expect(result.current.projects).toHaveLength(1)
    expect(result.current.projects[0].name).toBe('Do cache')
    expect(result.current.isLoading).toBe(false)
  })

  it('ignora cache vencido e mostra o erro', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue({ ok: false, status: 403, json: async () => [] })
    )
    window.localStorage.setItem(
      'portfolio-projects',
      JSON.stringify({
        savedAt: Date.now() - 8 * 24 * 60 * 60 * 1000,
        projects: [repositorio({ id: 42, name: 'Vencido' })]
      })
    )

    const { result } = renderHook(() => useFetchProjects(), {
      wrapper: criarWrapper()
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.projects).toEqual([])
  })

  it('grava o cache quando a busca dá certo', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [repositorio({ id: 11, name: 'Novo' })]
      })
    )

    const { result } = renderHook(() => useFetchProjects(), {
      wrapper: criarWrapper()
    })

    await waitFor(() => expect(result.current.projects).toHaveLength(1))

    const salvo = JSON.parse(
      window.localStorage.getItem('portfolio-projects') ?? '{}'
    )

    expect(salvo.projects[0].name).toBe('Novo')
    expect(typeof salvo.savedAt).toBe('number')
  })

  it('trata falha de rede como erro (sem ficar carregando para sempre)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    )

    const { result } = renderHook(() => useFetchProjects(), {
      wrapper: criarWrapper()
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.isLoading).toBe(false)
  })
})
