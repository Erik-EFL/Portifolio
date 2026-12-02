import { describe, expect, it, vi } from 'vitest'
import Card from './Card'
import { renderWithProviders, screen, within } from '@/test/utils'
import type { SkillCategory } from '@/@types/portfolio.entity'

const categorias: SkillCategory[] = [
  {
    title: 'Front-end',
    skills: [
      { name: 'React', level: 4 },
      { name: 'TypeScript', level: 5 },
      { name: 'Styled Components', level: 3 }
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

const montar = (skillsDetails: SkillCategory[], isLoading = false) => {
  mockUseLanguage.mockReturnValue({
    data: { skillsDetails },
    isLoading,
    language: 'ptBR'
  })

  return renderWithProviders(<Card />)
}

describe('Skills / Card', () => {
  it('renderiza um card por categoria, com as skills dentro', () => {
    montar(categorias)

    const cards = screen.getAllByRole('region')
    expect(cards).toHaveLength(2)

    const frontend = cards[0]
    expect(
      within(frontend).getByRole('heading', { name: 'Front-end' })
    ).toBeInTheDocument()
    expect(within(frontend).getByText('Styled Components')).toBeInTheDocument()
  })

  it('mostra a etiqueta de equivalência só em skill com nota numérica', () => {
    montar(categorias)

    const [frontend, outras] = screen.getAllByRole('region')

    // 4-5 → Avançado (2 skills), 3 → Intermediário (1 skill)
    expect(within(frontend).getAllByText('Avançado')).toHaveLength(2)
    expect(within(frontend).getByText('Intermediário')).toBeInTheDocument()
    // categoria sem nota não renderiza etiqueta nenhuma (antes saíam estrelas vazias)
    expect(
      within(outras).queryAllByText(/Básico|Intermediário|Avançado/)
    ).toHaveLength(0)
    expect(within(outras).getByText('Scrum')).toBeInTheDocument()
  })

  it('anuncia "Nível" apenas nas categorias que têm nota', () => {
    montar(categorias)

    const [frontend, outras] = screen.getAllByRole('region')

    expect(within(frontend).getByText('Nível')).toBeInTheDocument()
    expect(within(outras).queryByText('Nível')).not.toBeInTheDocument()
  })

  it('desenha a camada de bolinhas atrás dos cards (aria-hidden)', () => {
    montar(categorias)

    const camada = screen.getByTestId('skills-decorations')
    expect(camada).toHaveAttribute('aria-hidden', 'true')
    // 3 por lado + 1 no topo + 1 na base
    expect(camada.children).toHaveLength(8)
  })

  it('mostra o skeleton enquanto carrega', () => {
    montar([], true)

    expect(screen.queryAllByRole('region')).toHaveLength(0)
  })
})
