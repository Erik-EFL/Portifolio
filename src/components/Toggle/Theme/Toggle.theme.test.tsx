import { fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen } from '@/test/utils'
import { ThemeProvider } from '@/context/theme.context'
import ToggleTheme from './Toggle.theme'

// O provider de tema real entra na montagem: o que se testa aqui é o fio
// component -> contexto (checkbox marcado conforme o modo, clique alterna),
// e os detalhes do provider ficam no teste próprio do theme.context.
interface IOpcoesToggle {
  number?: number
  toggleTheme?: () => void
}

const renderarToggle = (opcoes?: IOpcoesToggle) =>
  renderWithProviders(
    <ThemeProvider>
      <ToggleTheme
        number={opcoes?.number ?? 1}
        toggleTheme={opcoes?.toggleTheme}
      />
    </ThemeProvider>
  )

describe('components/Toggle/Theme', () => {
  it('o checkbox vem marcado quando o modo salvo é dark', () => {
    window.localStorage.setItem('theme', 'dark')
    renderarToggle()

    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('clicar quando está claro muda o contexto para dark e marca o checkbox', () => {
    renderarToggle()

    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).not.toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('light')

    fireEvent.click(checkbox)

    expect(checkbox).toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('clicar quando está escuro volta para light', () => {
    window.localStorage.setItem('theme', 'dark')
    renderarToggle()

    fireEvent.click(screen.getByRole('checkbox'))

    expect(screen.getByRole('checkbox')).not.toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('o checkbox tem rótulo acessível e o label aponta para o id dele', () => {
    renderarToggle()

    const checkbox = screen.getByRole('checkbox', {
      name: 'check-box-change-Theme-color'
    })
    expect(checkbox).toHaveAttribute('id', 'change-Theme-color-1')
    expect(
      checkbox.closest('div')?.querySelector('label.label')
    ).toHaveAttribute('for', 'change-Theme-color-1')
  })

  it('o id do checkbox segue a prop number', () => {
    renderarToggle({ number: 2 })

    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'id',
      'change-Theme-color-2'
    )
  })

  it('o callback recebido por prop vence o do contexto', () => {
    const alternarTema = vi.fn()
    renderarToggle({ number: 1, toggleTheme: alternarTema })

    fireEvent.click(screen.getByRole('checkbox'))

    expect(alternarTema).toHaveBeenCalledTimes(1)
    // o switchTheme do contexto NÃO rodou: o modo continua claro
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })
})
