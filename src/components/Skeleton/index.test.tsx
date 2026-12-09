import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import * as Barrel from '@/components/Skeleton'

/**
 * O barrel só deve expor o que realmente existe. Todos os nomes listados em
 * index.ts são funções de componente — se uma exportação sumir (ou o nome
 * mudar), este teste quebra antes do import dinâmico das páginas.
 */
const EXPORTS_DE_COMPONENTES = [
  // primitivas de função (Skeleton.tsx)
  'SkeletonBox',
  'SkeletonDot',
  'SkeletonStatusRegion',
  'SkeletonText',
  // skeletons de página (PageSkeletons.tsx)
  'AboutSkeleton',
  'HomeContentSkeleton',
  'HomeImageSkeleton',
  'ProjectsSkeleton',
  'SkillsSkeleton',
  // fallback de rota (PageFallback.tsx)
  'PageFallback'
] as const

/** Styled components expostos pelo barrel (renderizados nos testes dos arquivos fonte). */
const EXPORTS_ESTILIZADOS = [
  'SkeletonLines',
  'SkeletonRow',
  'SrOnly',
  'SkeletonCardShell'
] as const

describe('components/Skeleton/index (barrel)', () => {
  it('exporta exatamente os componentes reais esperados', () => {
    const nomesEsperados = [...EXPORTS_DE_COMPONENTES, ...EXPORTS_ESTILIZADOS]

    for (const nome of nomesEsperados) {
      expect(
        Barrel[nome as keyof typeof Barrel],
        `export ${nome} deve existir`
      ).toBeDefined()
    }
  })

  it('componentes puros do barrel são funções', () => {
    for (const nome of EXPORTS_DE_COMPONENTES) {
      expect(
        typeof Barrel[nome as keyof typeof Barrel],
        `export ${nome} deve ser função`
      ).toBe('function')
    }
  })

  it('sem default export — só nomes nomeados', () => {
    expect('default' in Barrel).toBe(false)
  })

  it('o PageFallback importado pelo barrel renderiza o fallback de rota', () => {
    renderWithProviders(<Barrel.PageFallback />)

    expect(screen.getByText('Carregando página…')).toBeInTheDocument()
  })

  it('o HomeContentSkeleton importado pelo barrel anuncia a apresentação', () => {
    renderWithProviders(<Barrel.HomeContentSkeleton />)

    expect(screen.getByText('Carregando apresentação…')).toBeInTheDocument()
  })

  it('o SkeletonCardShell (styled) exporta frame de card com largura', () => {
    const { container } = renderWithProviders(
      <Barrel.SkeletonCardShell $width='280px' />
    )

    expect(container.firstElementChild).toHaveStyle({ width: '280px' })
  })
})
