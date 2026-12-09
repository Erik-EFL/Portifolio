import { describe, expect, it } from 'vitest'
import Video from './Video'
import { renderWithProviders, screen } from '@/test/utils'

const URL_ESPERADA = 'https://www.youtube.com/embed/xfgnUjnHIrY'

describe('Video (player do YouTube)', () => {
  it('renderiza o iframe com o título acessível do player', () => {
    renderWithProviders(<Video />)

    expect(screen.getByTitle('YouTube video player').tagName).toBe('IFRAME')
  })

  it('a src é o embed do vídeo sem parâmetros extras', () => {
    renderWithProviders(<Video />)

    expect(screen.getByTitle('YouTube video player')).toHaveAttribute(
      'src',
      URL_ESPERADA
    )
  })

  it('permite tela cheia e carregamento preguiçoso', () => {
    renderWithProviders(<Video />)

    const iframe = screen.getByTitle('YouTube video player')
    expect(iframe).toHaveAttribute('allowfullscreen')
    expect(iframe).toHaveAttribute('loading', 'lazy')
  })

  it('libera os recursos do player na política do embed', () => {
    renderWithProviders(<Video />)

    expect(screen.getByTitle('YouTube video player')).toHaveAttribute(
      'allow',
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
    )
  })
})
