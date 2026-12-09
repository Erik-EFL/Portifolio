import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import Image from './Image'

const montar = (props: Parameters<typeof Image>[0]) =>
  renderWithProviders(<Image {...props} />)

describe('ImageContainer / Image', () => {
  it('renderiza o <img> com src e alt', () => {
    montar({ src: 'perfil.webp', alt: 'foto de Erik' })

    expect(screen.getByRole('img', { name: 'foto de Erik' })).toHaveAttribute(
      'src',
      'perfil.webp'
    )
  })

  it('carrega lazy por default', () => {
    montar({ src: 'perfil.webp', alt: 'foto' })

    expect(screen.getByRole('img', { name: 'foto' })).toHaveAttribute(
      'loading',
      'lazy'
    )
  })

  it('aceita override para eager pelo consumidor', () => {
    montar({ src: 'perfil.webp', alt: 'foto', loading: 'eager' })

    expect(screen.getByRole('img', { name: 'foto' })).toHaveAttribute(
      'loading',
      'eager'
    )
  })

  it('repassa fetchpriority como atributo do DOM (minúsculo, sem warning do React)', () => {
    // React <19 descarta o camelCase fetchPriority com warning; a forma
    // minúscula passa direto ao DOM (comportamento real, espiado acima).
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    montar({ src: 'perfil.webp', alt: 'foto', fetchpriority: 'high' })

    expect(screen.getByRole('img', { name: 'foto' })).toHaveAttribute(
      'fetchpriority',
      'high'
    )
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('não escreve fetchpriority no DOM quando a prop não vem', () => {
    montar({ src: 'perfil.webp', alt: 'foto' })

    expect(screen.getByRole('img', { name: 'foto' })).not.toHaveAttribute(
      'fetchpriority'
    )
  })

  it('usa decoding async e repassa w/h como width/height', () => {
    montar({ src: 'banner.webp', alt: 'banner', w: 300, h: 150 })

    const img = screen.getByRole('img', { name: 'banner' })

    expect(img).toHaveAttribute('decoding', 'async')
    expect(img).toHaveAttribute('width', '300')
    expect(img).toHaveAttribute('height', '150')
  })
})
