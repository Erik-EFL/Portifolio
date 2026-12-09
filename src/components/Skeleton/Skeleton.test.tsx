import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import {
  SkeletonBox,
  SkeletonDot,
  SkeletonLines,
  SkeletonRow,
  SkeletonStatusRegion,
  SkeletonText,
  SrOnly
} from './Skeleton'

describe('components/Skeleton', () => {
  describe('SkeletonBox', () => {
    it('converte tamanho numérico para px', () => {
      const { container } = renderWithProviders(
        <SkeletonBox width={120} height={28} radius={10} />
      )

      expect(container.firstElementChild).toHaveStyle({
        width: '120px',
        height: '28px',
        'border-radius': '10px'
      })
    })

    it('mantém tamanhos em string e cai nos padrões quando ausentes', () => {
      const { container } = renderWithProviders(<SkeletonBox width='58%' />)

      const box = container.firstElementChild as HTMLElement
      expect(box).toHaveStyle({ width: '58%' })
      // padrões do styled component quando a prop não vem
      expect(box).toHaveStyle({ 'border-radius': '8px' })
      // 1rem em jsdom computa para 16px (root font-size)
      expect(getComputedStyle(box).height).toBe('16px')
    })
  })

  describe('SkeletonDot', () => {
    it('desenha círculo do tamanho informado', () => {
      const { container } = renderWithProviders(<SkeletonDot size={16} />)

      const dot = container.firstElementChild as HTMLElement
      expect(dot).toHaveStyle({ width: '16px', height: '16px' })
      expect(dot).toHaveStyle({ 'border-radius': '50%' })
    })

    it('usa o tamanho padrão de 48px sem prop', () => {
      const { container } = renderWithProviders(<SkeletonDot />)

      const dot = container.firstElementChild as HTMLElement
      expect(dot).toHaveStyle({ width: '48px', height: '48px' })
    })
  })

  describe('SkeletonText', () => {
    it('renderiza as linhas pedidas e encurta só a última', () => {
      const { container } = renderWithProviders(<SkeletonText lines={3} />)

      const bloco = container.firstElementChild as HTMLElement
      const linhas = Array.from(bloco.children) as HTMLElement[]
      expect(linhas).toHaveLength(3)
      expect(linhas[0]).toHaveStyle({ width: '100%', height: '14px' })
      expect(linhas[1]).toHaveStyle({ width: '100%' })
      // última linha curta quando há mais de uma e widths não vem
      expect(linhas[2]).toHaveStyle({ width: '62%' })
      // gap padrão entra como estilo inline
      expect(bloco.style.gap).toBe('10px')
    })

    it('respeita widths por linha, lineHeight e gap customizados', () => {
      const { container } = renderWithProviders(
        <SkeletonText
          lines={2}
          widths={['88%', '40%']}
          lineHeight={20}
          gap={6}
        />
      )

      const bloco = container.firstElementChild as HTMLElement
      const linhas = Array.from(bloco.children) as HTMLElement[]
      expect(linhas[0]).toHaveStyle({ width: '88%', height: '20px' })
      // widths cobre a última linha também — sem encurtamento automático
      expect(linhas[1]).toHaveStyle({ width: '40%' })
      expect(bloco.style.gap).toBe('6px')
    })

    it('não encurta parágrafo de uma linha só', () => {
      const { container } = renderWithProviders(<SkeletonText lines={1} />)

      const bloco = container.firstElementChild as HTMLElement
      expect(bloco.children).toHaveLength(1)
      expect(bloco.firstElementChild).toHaveStyle({ width: '100%' })
    })
  })

  describe('SkeletonStatusRegion', () => {
    it('é live region "status" com aria-busy e rótulo para leitores de tela', () => {
      renderWithProviders(
        <SkeletonStatusRegion label='Carregando lista…'>
          <SkeletonBox width={100} height={20} />
        </SkeletonStatusRegion>
      )

      const region = screen.getByRole('status')
      expect(region).toHaveAttribute('aria-live', 'polite')
      expect(region).toHaveAttribute('aria-busy', 'true')
      // o visual é decorativo; o rótulo vira texto para o leitor de tela
      expect(screen.getByText('Carregando lista…')).toBeInTheDocument()
      expect(region.firstElementChild).not.toBeNull()
    })

    it('usa o rótulo padrão quando nenhum é passado', () => {
      renderWithProviders(<SkeletonStatusRegion />)

      expect(screen.getByText('Carregando conteúdo…')).toBeInTheDocument()
    })
  })

  describe('re-exports (SkeletonLines / SkeletonRow / SrOnly)', () => {
    it('renderizam como linha, fileira e texto só de leitor de tela', () => {
      const { container } = renderWithProviders(
        <SkeletonRow style={{ justifyContent: 'flex-start' }}>
          <SrOnly>só leitor de tela</SrOnly>
          <SkeletonLines />
        </SkeletonRow>
      )

      const row = container.firstElementChild as HTMLElement
      expect(row).toHaveStyle({ display: 'flex' })
      // style inline do chamador sobrepõe o padrão do styled component
      expect(row.style.justifyContent).toBe('flex-start')
      expect(screen.getByText('só leitor de tela')).toBeInTheDocument()
    })
  })

  it('SkeletonText não tem nenhum papel acessível (puro visual)', () => {
    const { container } = renderWithProviders(<SkeletonText lines={2} />)

    const bloco = container.firstElementChild as HTMLElement
    expect(bloco.getAttribute('role')).toBeNull()
    expect(bloco.getAttribute('aria-live')).toBeNull()
  })
})
