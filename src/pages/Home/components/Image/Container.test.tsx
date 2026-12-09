import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import Container from './Container'

describe('Home / Container (imagem do hero)', () => {
  it('renderiza a imagem do perfil com o alt fixo', () => {
    renderWithProviders(<Container />)

    expect(
      screen.getByRole('img', { name: 'imagem de Erik lima' })
    ).toBeInTheDocument()
  })

  it('a src é o asset do perfil', () => {
    renderWithProviders(<Container />)

    expect(screen.getByRole('img').getAttribute('src')).toContain('perfil.webp')
  })

  it('carrega eager: o hero é o LCP e não pode herdar o lazy default do <Image>', () => {
    renderWithProviders(<Container />)

    expect(screen.getByRole('img')).toHaveAttribute('loading', 'eager')
  })

  it('pede prioridade de fetch alta no DOM, na forma minúscula que chega lá', () => {
    renderWithProviders(<Container />)

    expect(screen.getByRole('img')).toHaveAttribute('fetchpriority', 'high')
  })
})
