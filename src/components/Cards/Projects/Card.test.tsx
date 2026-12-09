import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import Card from './Card'

type CardProps = Parameters<typeof Card>[0]

// Sem fetch: o card recebe as props prontas (a página projeta o useFetchProjects).
const card = (overrides: Partial<CardProps> = {}): CardProps => ({
  id: 'appdelivery',
  name: 'AppDelivery',
  description: 'App de entregas',
  gitHub: 'https://github.com/Erik-EFL/AppDelivery',
  image: 'icone.jpg',
  ...overrides
})

const montar = (overrides: Partial<CardProps> = {}) =>
  renderWithProviders(<Card {...card(overrides)} />)

describe('Cards / Projects / Card', () => {
  it('renderiza o card com título, descrição, capa e rótulo acessível', () => {
    montar()

    expect(
      screen.getByRole('article', { name: 'AppDelivery' })
    ).toHaveAttribute('id', 'appdelivery')
    expect(screen.getByRole('heading', { name: 'AppDelivery' })).toBeVisible()
    expect(screen.getByText('App de entregas')).toBeInTheDocument()

    const capa = screen.getByRole('img', {
      name: 'Prévia do projeto AppDelivery'
    })
    expect(capa).toHaveAttribute('src', 'icone.jpg')
  })

  it('o botão Git Hub é link externo com href absoluto, target e rel', () => {
    montar()

    const link = screen.getByRole('link', { name: 'Git Hub' })

    expect(link).toHaveAttribute(
      'href',
      'https://github.com/Erik-EFL/AppDelivery'
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('o botão Site só aparece com homepage e leva à URL recebida', () => {
    montar({ site: 'https://appdelivery.example.com' })

    const link = screen.getByRole('link', { name: 'Site' })

    expect(link).toHaveAttribute('href', 'https://appdelivery.example.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('sem homepage (undefined ou vazio) o link Site não existe', () => {
    const { unmount } = montar({ site: undefined })
    expect(screen.queryByRole('link', { name: 'Site' })).not.toBeInTheDocument()
    unmount()

    montar({ site: '' })
    expect(screen.queryByRole('link', { name: 'Site' })).not.toBeInTheDocument()
    // o Git Hub continua
    expect(screen.getByRole('link', { name: 'Git Hub' })).toBeInTheDocument()
  })
})
