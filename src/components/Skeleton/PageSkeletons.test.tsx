import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen, within } from '@/test/utils'
import {
  AboutSkeleton,
  HomeContentSkeleton,
  HomeImageSkeleton,
  ProjectsSkeleton,
  SkillsSkeleton
} from './PageSkeletons'
import { SkeletonCardShell, SkeletonProjectCard } from './Skeleton.styled'

/**
 * Os placeholders são árvores de divs estilizadas sem papéis próprios — o
 * comportamento visível é: cada página anuncia o carregamento no próprio
 * status region e desenha a mesma quantidade de blocos do conteúdo real.
 * Para contar blocos iguais, um elemento de referência expõe a classe-base do
 * styled component (todos os clones a compartilham).
 */
const comLargura = (container: HTMLElement, width: string) =>
  Array.from(container.querySelectorAll('*')).filter(
    el => getComputedStyle(el).width === width
  )

const comAltura = (container: HTMLElement, height: string) =>
  Array.from(container.querySelectorAll('*')).filter(
    el => getComputedStyle(el).height === height
  )

const comBordaNaoNula = (elementos: Element[]) =>
  elementos.filter(el => getComputedStyle(el).borderRadius !== '0px')

describe('components/Skeleton/PageSkeletons', () => {
  describe('HomeContentSkeleton', () => {
    it('anuncia "Carregando apresentação…" ao montar', () => {
      renderWithProviders(<HomeContentSkeleton />)

      const region = screen.getByRole('status')
      expect(region).toHaveAttribute('aria-live', 'polite')
      expect(region).toHaveAttribute('aria-busy', 'true')
      expect(screen.getByText('Carregando apresentação…')).toBeInTheDocument()
    })

    it('desenha bolinha, título, parágrafo e rodapé nos tamanhos reais', () => {
      const { container } = renderWithProviders(<HomeContentSkeleton />)

      // bolinha 16px com aspecto de círculo
      const bolinhas = comBordaNaoNula(comLargura(container, '16px'))
      expect(bolinhas).toHaveLength(1)
      expect(bolinhas[0]).toHaveStyle({ 'border-radius': '50%' })

      // título 38px e caixas do texto (168px) e do rodapé (172px)
      expect(comAltura(container, '38px')).toHaveLength(1)
      expect(comLargura(container, '168px')).toHaveLength(1)
      expect(comLargura(container, '172px')).toHaveLength(1)

      // parágrafo de 3 linhas com os recuos do conteúdo real
      // (a fileira do topo também usa gap 10px, mas tem 2 filhos)
      const paragrafos = Array.from(
        container.querySelectorAll<HTMLElement>('*')
      ).filter(el => el.style.gap === '10px' && el.children.length === 3)
      expect(paragrafos).toHaveLength(1)
      expect(paragrafos[0].children).toHaveLength(3)
    })
  })

  describe('HomeImageSkeleton', () => {
    it('anuncia "Carregando foto…" e desenha o círculo de 500px', () => {
      const { container } = renderWithProviders(<HomeImageSkeleton />)

      expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
      expect(screen.getByText('Carregando foto…')).toBeInTheDocument()

      const circulos = comBordaNaoNula(comLargura(container, '500px'))
      expect(circulos).toHaveLength(1)
      expect(circulos[0]).toHaveStyle({ height: '500px' })
    })
  })

  describe('AboutSkeleton', () => {
    it('anuncia "Carregando sobre mim…" com coluna única de 3 parágrafos', () => {
      const { container } = renderWithProviders(<AboutSkeleton />)

      expect(screen.getByText('Carregando sobre mim…')).toBeInTheDocument()

      // 3 blocos de texto (gap padrão 10px cada) dentro de uma coluna (gap 22px)
      const paragrafos = Array.from(container.querySelectorAll('*')).filter(
        el => (el as HTMLElement).style.gap === '10px'
      )
      expect(paragrafos).toHaveLength(3)

      // coluna única centralizada: um único contêiner de blocos (gap 22px)
      const colunas = Array.from(container.querySelectorAll('*')).filter(
        el => (el as HTMLElement).style.gap === '22px'
      )
      expect(colunas).toHaveLength(1)

      // 3 + 2 + 2 = 7 linhas de texto
      expect(comAltura(container, '14px')).toHaveLength(7)
    })
  })

  describe('SkillsSkeleton', () => {
    it('anuncia "Carregando habilidades…" e desenha 3 cards', () => {
      // a referência expõe a classe-base base do card
      const { container } = renderWithProviders(
        <>
          <SkillsSkeleton />
          <SkeletonCardShell $width='280px' data-testid='ref-card' />
        </>
      )

      expect(screen.getByText('Carregando habilidades…')).toBeInTheDocument()

      const base = (
        container.querySelector('[data-testid="ref-card"]') as HTMLElement
      ).classList[0]
      // 3 cards do skeleton + 1 referência
      expect(container.querySelectorAll(`.${base}`)).toHaveLength(4)
    })

    it('cada card traz cabeçalho e 4 linhas de habilidade', () => {
      const { container } = renderWithProviders(<SkillsSkeleton />)

      // cabeçalho 110px: um por card; largura 12: uma coluna lateral por linha
      expect(comAltura(container, '18px')).toHaveLength(3)
      // linhas alternam 96px/78px: 2 de cada por card
      expect(comLargura(container, '96px')).toHaveLength(6)
      expect(comLargura(container, '78px')).toHaveLength(6)
    })
  })

  describe('ProjectsSkeleton', () => {
    it('anuncia "Carregando projetos…" e desenha 6 cards numa lista main', () => {
      const { container } = renderWithProviders(
        <>
          <ProjectsSkeleton />
          <SkeletonProjectCard data-testid='ref-card' />
        </>
      )

      const region = screen.getByRole('status')
      expect(
        within(region).getByText('Carregando projetos…')
      ).toBeInTheDocument()

      // SkeletonProjectsList é <main>: o placeholder ocupa o papel do conteúdo
      expect(screen.getByRole('main')).toBeInTheDocument()

      const base = (
        container.querySelector('[data-testid="ref-card"]') as HTMLElement
      ).classList[0]
      // 6 cards do skeleton + 1 referência
      expect(container.querySelectorAll(`.${base}`)).toHaveLength(7)
    })

    it('cada card tem capa 150px e dois botões de ação', () => {
      const { container } = renderWithProviders(<ProjectsSkeleton />)

      expect(comAltura(container, '150px')).toHaveLength(6)
      expect(comLargura(container, '74px')).toHaveLength(6)
      expect(comLargura(container, '54px')).toHaveLength(6)
      // cada card tem um parágrafo de 2 linhas (gap 8px)
      const paragrafos = Array.from(container.querySelectorAll('*')).filter(
        el => (el as HTMLElement).style.gap === '8px'
      )
      expect(paragrafos).toHaveLength(6)
    })
  })
})
