import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { DATA_SECTION_KEYS } from '@/services/portfolio-data.service'
import { Icon, ICONS, SECTION_ICONS } from './Admin.icons'

describe('Admin / Icon', () => {
  it('renderiza svg com atributos decorativos e tamanho default 16', () => {
    const { container } = render(<Icon path={ICONS.check} />)

    const svg = container.querySelector('svg') as SVGSVGElement

    expect(svg).toBeInTheDocument()
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    expect(svg).toHaveAttribute('width', '16')
    expect(svg).toHaveAttribute('height', '16')
    expect(svg).toHaveAttribute('fill', 'none')
    expect(svg).toHaveAttribute('stroke', 'currentColor')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')
  })

  it('repassa o tamanho e a classe informados', () => {
    const { container } = render(
      <Icon path={ICONS.eye} size={32} className='minha-classe' />
    )

    const svg = container.querySelector('svg') as SVGSVGElement

    expect(svg).toHaveAttribute('width', '32')
    expect(svg).toHaveAttribute('height', '32')
    expect(svg).toHaveClass('minha-classe')
  })

  it('reparte caminhos compostos (com " M") em múltiplos <path>', () => {
    const { container } = render(<Icon path='M1 1 L2 2 M5 5 L6 6' />)

    const caminhos = container.querySelectorAll('path')

    expect(caminhos).toHaveLength(2)
    expect(caminhos[0]).toHaveAttribute('d', 'M1 1 L2 2')
    expect(caminhos[1]).toHaveAttribute('d', 'M5 5 L6 6')
  })

  it('renderiza um caminho único sem prefixo extra', () => {
    const { container } = render(<Icon path='M5 13l4 4L19 7' />)

    const caminhos = container.querySelectorAll('path')

    expect(caminhos).toHaveLength(1)
    expect(caminhos[0]).toHaveAttribute('d', 'M5 13l4 4L19 7')
  })

  it('SECTION_ICONS cobre todas as chaves de seção do banco', () => {
    expect(Object.keys(SECTION_ICONS).sort()).toEqual(
      [...DATA_SECTION_KEYS].sort()
    )

    expect(SECTION_ICONS.navigation).toBe(ICONS.list)
    expect(SECTION_ICONS.home).toBe(ICONS.home)
    expect(SECTION_ICONS.about).toBe(ICONS.user)
    expect(SECTION_ICONS.skills).toBe(ICONS.bolt)
    expect(SECTION_ICONS.skillsDetails).toBe(ICONS.doc)
  })

  it('ICONS tem os glyphs usados pelo painel', () => {
    const usadosNoPainel = [
      'home',
      'user',
      'bolt',
      'doc',
      'list',
      'box',
      'external',
      'logout',
      'check',
      'cross',
      'upload',
      'eye',
      'grid',
      'code',
      'trash',
      'restore',
      'file',
      'copy',
      'plus'
    ] as const

    usadosNoPainel.forEach(glyph => {
      expect(typeof ICONS[glyph]).toBe('string')
      expect(ICONS[glyph].length).toBeGreaterThan(0)
    })
  })
})
