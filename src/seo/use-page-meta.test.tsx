import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LocalizedPageMeta } from './page-meta'
import { SITE_URL } from './page-meta'
import { usePageMeta } from './use-page-meta'
import { renderWithProviders } from '@/test/utils'

const mockUseLanguage = vi.fn()

vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

const meta: LocalizedPageMeta = {
  ptBR: {
    title: 'Sobre | Erik Ferreira Lima',
    description: 'Sobre Erik em português.'
  },
  enUS: {
    title: 'About | Erik Ferreira Lima',
    description: 'About Erik in English.'
  }
}

const Pagina = ({ meta, path }: { meta: LocalizedPageMeta; path: string }) => {
  usePageMeta(meta, path)
  return null
}

const conteudo = (seletor: string) =>
  document.head.querySelector(seletor)?.getAttribute('content')

const canonical = () =>
  document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')

describe('usePageMeta', () => {
  beforeEach(() => {
    mockUseLanguage.mockReset()
    mockUseLanguage.mockReturnValue({ language: 'ptBR' })
    // limpa o head sem innerHTML (conteúdo nunca vem de fonte externa, mas
    // não vale o warning de XSS do linter de segurança)
    document.title = ''
    document.head.replaceChildren()
    document.documentElement.lang = ''
  })

  it('aplica as metas da rota no idioma ativo ao montar', () => {
    renderPagina(meta, '/about')

    expect(document.title).toBe('Sobre | Erik Ferreira Lima')
    expect(conteudo('meta[name="description"]')).toBe(
      'Sobre Erik em português.'
    )
    expect(canonical()).toBe(`${SITE_URL}/about`)
    expect(document.documentElement.lang).toBe('pt-BR')
    expect(conteudo('meta[property="og:locale"]')).toBe('pt_BR')
  })

  it('troca o idioma das metas quando o idioma ativo muda', () => {
    const { rerender } = renderPagina(meta, '/about')
    expect(document.title).toBe('Sobre | Erik Ferreira Lima')
    expect(document.documentElement.lang).toBe('pt-BR')

    mockUseLanguage.mockReturnValue({ language: 'enUS' })
    rerender(<Pagina meta={meta} path='/about' />)

    expect(document.title).toBe('About | Erik Ferreira Lima')
    expect(document.documentElement.lang).toBe('en')
    expect(conteudo('meta[property="og:locale"]')).toBe('en_US')
  })

  it('cai no texto base ptBR quando o idioma ativo não tem tradução', () => {
    const semEnUS = { ptBR: meta.ptBR } as unknown as LocalizedPageMeta
    mockUseLanguage.mockReturnValue({ language: 'enUS' })

    renderPagina(semEnUS, '/projects')

    expect(document.title).toBe('Sobre | Erik Ferreira Lima')
    expect(conteudo('meta[name="description"]')).toBe(
      'Sobre Erik em português.'
    )
    // o idioma do documento continua o ativo, mesmo com conteúdo do base
    expect(document.documentElement.lang).toBe('en')
    expect(conteudo('meta[property="og:locale"]')).toBe('en_US')
  })

  it('reatualiza as metas quando a rota muda', () => {
    const { rerender } = renderPagina(meta, '/about')
    expect(canonical()).toBe(`${SITE_URL}/about`)

    rerender(<Pagina meta={meta} path='/skills' />)

    expect(canonical()).toBe(`${SITE_URL}/skills`)
    expect(conteudo('meta[property="og:url"]')).toBe(`${SITE_URL}/skills`)
  })

  it('reatualiza as metas quando o objeto de metas muda', () => {
    const { rerender } = renderPagina(meta, '/about')

    const metasNovas: LocalizedPageMeta = {
      ptBR: {
        title: 'Título novo | Erik Ferreira Lima',
        description: 'Descrição nova.'
      },
      enUS: meta.enUS
    }
    rerender(<Pagina meta={metasNovas} path='/about' />)

    expect(document.title).toBe('Título novo | Erik Ferreira Lima')
    expect(conteudo('meta[name="description"]')).toBe('Descrição nova.')
  })
})

const renderPagina = (meta: LocalizedPageMeta, path: string) =>
  renderWithProviders(<Pagina meta={meta} path={path} />)
