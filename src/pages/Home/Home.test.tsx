import { beforeEach, describe, expect, it, vi } from 'vitest'
import Home from './Home'
import { SITE_URL } from '@/seo/page-meta'
import { renderWithProviders, screen, within } from '@/test/utils'

const mockUseLanguage = vi.fn()

vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

// Os filhos entram como stubs identificáveis: aqui o que se testa é a MONTAGEM
// da página (quais seções, em que ordem, com quais props) — o comportamento
// interno de cada filho já vive nos próprios testes. O stub serializa as props
// recebidas para o caso do filho renderizar com props inesperadas.
vi.mock('./components/Content/Content', () => ({
  default: (props: Record<string, unknown>) => (
    <div data-testid='hero-content' data-props={JSON.stringify(props)} />
  )
}))

vi.mock('./components/Image/Container', () => ({
  default: (props: Record<string, unknown>) => (
    <div data-testid='hero-imagem' data-props={JSON.stringify(props)} />
  )
}))

const montar = ({ isLoading = false, language = 'ptBR' } = {}) => {
  mockUseLanguage.mockReturnValue({ language, isLoading })

  return renderWithProviders(<Home />)
}

// O efeito do usePageMeta escreve no head do documento: limpar antes (sem
// innerHTML) evita que título/metas/canonical vazem de um teste para o outro,
// o que mascararia uma meta que deixou de ser aplicada.
const conteudo = (seletor: string) =>
  document.head.querySelector(seletor)?.getAttribute('content')

const canonical = () =>
  document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')

describe('Home', () => {
  beforeEach(() => {
    mockUseLanguage.mockReset()
    document.title = ''
    document.head.replaceChildren()
    document.documentElement.lang = ''
  })

  it('monta o hero e o container da imagem, hero primeiro', () => {
    montar()

    const hero = screen.getByTestId('hero-content')
    const imagem = screen.getByTestId('hero-imagem')

    expect(hero).toBeInTheDocument()
    expect(imagem).toBeInTheDocument()
    // O empilhamento no mobile é só CSS (column-reverse): no DOM o hero vem antes
    expect(
      hero.compareDocumentPosition(imagem) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('não repassa props: cada filho busca o próprio conteúdo no store', () => {
    montar()

    expect(screen.getByTestId('hero-content')).toHaveAttribute(
      'data-props',
      '{}'
    )
    expect(screen.getByTestId('hero-imagem')).toHaveAttribute(
      'data-props',
      '{}'
    )
  })

  it('no carregamento troca hero e imagem pelos dois skeletons da Home', () => {
    montar({ isLoading: true })

    expect(screen.queryByTestId('hero-content')).not.toBeInTheDocument()
    expect(screen.queryByTestId('hero-imagem')).not.toBeInTheDocument()

    // Mesma ordem do conteúdo real: apresentação antes da foto
    const regioes = screen.getAllByRole('status')
    expect(regioes).toHaveLength(2)
    expect(regioes[0]).toHaveAttribute('aria-busy', 'true')
    expect(
      within(regioes[0]).getByText('Carregando apresentação…')
    ).toBeInTheDocument()
    expect(within(regioes[1]).getByText('Carregando foto…')).toBeInTheDocument()
  })

  it('recoloca o conteúdo no lugar dos skeletons no fim do carregamento', () => {
    const { rerender } = montar({ isLoading: true })
    expect(screen.queryByTestId('hero-content')).not.toBeInTheDocument()

    mockUseLanguage.mockReturnValue({ language: 'ptBR', isLoading: false })
    rerender(<Home />)

    expect(screen.getByTestId('hero-content')).toBeInTheDocument()
    expect(screen.getByTestId('hero-imagem')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('aplica as metas da home em pt-BR (título, description e canonical na raiz)', () => {
    montar()

    expect(document.title).toBe(
      'Erik Ferreira Lima | Desenvolvedor Full Stack JavaScript'
    )
    expect(conteudo('meta[name="description"]')).toBe(
      'Portfólio de Erik Ferreira Lima, desenvolvedor full stack JavaScript: React, React Native, Node.js e TypeScript, projetos e contato.'
    )
    expect(canonical()).toBe(`${SITE_URL}/`)
    expect(conteudo('meta[property="og:locale"]')).toBe('pt_BR')
  })

  it('aplica as metas da home em inglês quando o idioma ativo é o enUS', () => {
    montar({ language: 'enUS' })

    expect(document.title).toBe(
      'Erik Ferreira Lima | Full Stack JavaScript Developer'
    )
    expect(document.documentElement.lang).toBe('en')
    expect(canonical()).toBe(`${SITE_URL}/`)
    expect(conteudo('meta[property="og:locale"]')).toBe('en_US')
  })
})
