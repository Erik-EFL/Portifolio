import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import type { SkillCategory, TLanguage } from '@/@types/portfolio.entity'
import Skills from './Skills'
import { renderWithProviders, screen, within } from '@/test/utils'
import { SITE_URL } from '@/seo'

const categorias: SkillCategory[] = [
  {
    title: 'Front-end',
    skills: [
      { name: 'React', level: 4 },
      { name: 'TypeScript', level: 5 }
    ]
  },
  {
    title: 'Outras habilidades',
    skills: [{ name: 'Scrum' }, { name: 'Kanban' }]
  }
]

const mockUseLanguage = vi.fn()

vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

interface ISrOnlyMockProps {
  /** O `as` do styled é o que muda o DOM na página: a página passa h1. */
  as?: string
  children?: ReactNode
}

/**
 * O SrOnly real é invisível de propósito: o teste da página precisa enxergar
 * o h1 que ele carrega, então o stub preserva só o contrato essencial —
 * `as` trocando o elemento e os filhos embaixo dele.
 */
const mockSrOnly = ({ as, children }: ISrOnlyMockProps) => {
  const Elemento = (as ?? 'span') as 'span'
  return <Elemento data-testid='sr-only'>{children}</Elemento>
}

const mockSkillsSkeleton = () => <div data-testid='skills-skeleton' />

/**
 * Os componentes de @/components/Skeleton têm testes próprios: aqui viram
 * marcadores e o estado do hook é mock no nível de módulo (sem rede).
 */
vi.mock('@/components/Skeleton', () => ({
  SrOnly: (props: ISrOnlyMockProps) => mockSrOnly(props),
  SkillsSkeleton: () => mockSkillsSkeleton()
}))

const valorUseLanguage = (
  estado: {
    skillsDetails?: SkillCategory[]
    isLoading?: boolean
    language?: TLanguage
  } = {}
) => ({
  language: estado.language ?? ('ptBR' as TLanguage),
  changeLanguage: vi.fn(),
  data: { skillsDetails: estado.skillsDetails ?? categorias },
  isLoading: estado.isLoading ?? false,
  error: null,
  retry: vi.fn()
})

const montar = (estado?: Parameters<typeof valorUseLanguage>[0]) => {
  mockUseLanguage.mockReturnValue(valorUseLanguage(estado))

  return renderWithProviders(<Skills />)
}

const trocarIdioma = (estado: Parameters<typeof valorUseLanguage>[0]) => {
  mockUseLanguage.mockReturnValue(valorUseLanguage(estado))
}

const canonical = () =>
  document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')

describe('Skills (página)', () => {
  beforeEach(() => {
    mockUseLanguage.mockReset()
    // usePageMeta consulta o documento: recomeça limpo a cada caso.
    document.title = ''
    // conteúdo nunca vem de fonte externa: replaceChildren evita o warning
    // de XSS do linter de segurança.
    document.head.replaceChildren()
    document.documentElement.lang = ''
  })

  it('renderiza os cards de cada categoria da seção', () => {
    montar()

    const cards = screen.getAllByRole('region')

    expect(cards).toHaveLength(2)
    expect(
      within(cards[0]).getByRole('heading', { level: 2, name: 'Front-end' })
    ).toBeInTheDocument()
    expect(within(cards[0]).getByText('React')).toBeInTheDocument()
    expect(
      within(cards[1]).getByRole('heading', {
        level: 2,
        name: 'Outras habilidades'
      })
    ).toBeInTheDocument()
    expect(within(cards[1]).getByText('Kanban')).toBeInTheDocument()
  })

  it('exibe o título da página em h1 de leitor de tela (SrOnly)', () => {
    montar()

    const titulo = screen.getByRole('heading', {
      level: 1,
      name: 'Habilidades'
    })

    // o stub respeita o `as='h1'`: o elemento existe de verdade fora do fluxo
    // visual, sem texto visível na página
    expect(titulo).toHaveAttribute('data-testid', 'sr-only')
  })

  it('localiza o h1 e as metas da rota ao trocar o idioma', () => {
    const { rerender } = montar()

    expect(document.title).toBe('Habilidades | Erik Ferreira Lima')
    expect(canonical()).toBe(`${SITE_URL}/skills`)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Habilidades' })
    ).toBeInTheDocument()

    trocarIdioma({ language: 'enUS' })
    rerender(<Skills />)

    expect(document.title).toBe('Skills | Erik Ferreira Lima')
    expect(canonical()).toBe(`${SITE_URL}/skills`)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Skills' })
    ).toBeInTheDocument()
  })

  it('mostra o skeleton de skills no fallback de carregamento', () => {
    // o fallback vive no filho Card, mas o estado vem do hook da página:
    // a página inteira sai do skeleton com os dados mockados no módulo
    montar({ isLoading: true })

    expect(screen.getByTestId('skills-skeleton')).toBeInTheDocument()
    expect(screen.queryAllByRole('region')).toHaveLength(0)
    expect(screen.queryByText('React')).not.toBeInTheDocument()
  })

  it('cai no título ptBR quando o idioma ativo não tem rótulo', () => {
    // idioma fora do par conhecido só chega por storage legado ou terceiro
    // idioma futuro: o layout nunca pode ficar sem h1
    montar({ language: 'frFR' as TLanguage, skillsDetails: [] })

    expect(
      screen.getByRole('heading', { level: 1, name: 'Habilidades' })
    ).toBeInTheDocument()
  })
})
