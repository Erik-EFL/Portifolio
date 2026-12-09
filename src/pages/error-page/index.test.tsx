import { describe, expect, it } from 'vitest'
import ErrorScreen from './index'
import { renderWithProviders, screen } from '@/test/utils'

describe('ErrorScreen (página de erro)', () => {
  it('mostra o texto padrão quando nenhuma prop é passada', () => {
    renderWithProviders(<ErrorScreen />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Ops! Parece que algo de errado aconteceu:'
      })
    ).toBeInTheDocument()
    expect(screen.getByText('Status code: 500')).toBeInTheDocument()
    expect(
      screen.getByText('Erro: Erro ao carregar a página')
    ).toBeInTheDocument()
  })

  it('usa a mensagem e o status code fornecidos', () => {
    renderWithProviders(
      <ErrorScreen
        message='Não foi possível buscar os projetos'
        statusCode={404}
      />
    )

    expect(screen.getByText('Status code: 404')).toBeInTheDocument()
    expect(
      screen.getByText('Erro: Não foi possível buscar os projetos')
    ).toBeInTheDocument()
    // quem fornece um valor troca o texto: não sobrevive o padrão
    expect(screen.queryByText('Status code: 500')).not.toBeInTheDocument()
  })

  it('cai no texto base quando a mensagem chega vazia', () => {
    renderWithProviders(<ErrorScreen message='' statusCode={500} />)

    expect(
      screen.getByText('Erro: Erro ao carregar a página')
    ).toBeInTheDocument()
  })
})
