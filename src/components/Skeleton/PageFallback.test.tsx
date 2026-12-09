import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import { PageFallback } from './PageFallback'

describe('components/Skeleton/PageFallback', () => {
  it('anuncia "Carregando página…" em live region e fica ocupado', () => {
    const { container } = renderWithProviders(<PageFallback />)

    const region = screen.getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Carregando página…')).toBeInTheDocument()

    // estrutura: rótulo (SrOnly) + bloco de título + parágrafo de 3 linhas
    expect(region.children).toHaveLength(2)
    const conteudo = region.children[1] as HTMLElement
    expect(conteudo.children).toHaveLength(2)
    const [titulo, paragrafo] = Array.from(conteudo.children) as HTMLElement[]
    expect(getComputedStyle(titulo).height).toBe('32px')
    expect(paragrafo.children).toHaveLength(3)
    expect(paragrafo.children[0]).toHaveStyle({ width: '100%' })
    expect(paragrafo.children[1]).toHaveStyle({ width: '88%' })
    expect(paragrafo.children[2]).toHaveStyle({ width: '64%' })
    expect(container).toBeInTheDocument()
  })

  it('só existe enquanto montado: desmontar remove o status da árvore', () => {
    const { rerender } = renderWithProviders(<PageFallback />)

    expect(screen.getByRole('status')).toBeInTheDocument()

    // o conteúdo real assumindo o lugar do Suspense derruba o fallback
    rerender(null)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
