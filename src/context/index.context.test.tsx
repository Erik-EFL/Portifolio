import { describe, expect, it } from 'vitest'
import { theme as darkTheme } from '@/Styles/dark-theme'
import { theme as lightTheme } from '@/Styles/light-theme'
import { ContextProvider } from './index.context'
import { useTheme } from './theme.context'
import { renderWithProviders, screen, userEvent } from '@/test/utils'

/**
 * Consumidor fake na forma que as páginas usam: os hooks expostos pela
 * composição têm que entregar todos os campos que quem renderiza espera.
 */
const Consumidor = () => {
  const { themeMode, switchTheme, theme } = useTheme()

  return (
    <>
      <span data-testid='modo'>modo:{themeMode}</span>
      <span data-testid='tema-ativo'>tema:{theme.mode}</span>
      <span data-testid='tema-claro'>{String(theme === lightTheme)}</span>
      <span data-testid='tema-escuro'>{String(theme === darkTheme)}</span>
      <button type='button' onClick={switchTheme}>
        Alternar tema
      </button>
    </>
  )
}

const renderCompositor = () =>
  renderWithProviders(
    <ContextProvider>
      <p data-testid='conteudo-filho'>conteúdo da página</p>
      <Consumidor />
    </ContextProvider>
  )

describe('ContextProvider (composição global de contexto)', () => {
  it('renderiza os filhos através da cadeia de providers', () => {
    renderCompositor()

    expect(screen.getByTestId('conteudo-filho')).toBeInTheDocument()
  })

  it('expõe os campos que os consumidores esperam (modo, troca e tema)', () => {
    renderCompositor()

    // sem storage e sem pref-scheme (stub do setup), o modo inicial é claro —
    // e `theme` é a instância real do tema claro, não um valor furo
    expect(screen.getByTestId('modo')).toHaveTextContent('modo:light')
    expect(screen.getByTestId('tema-ativo')).toHaveTextContent('tema:light')
    expect(screen.getByTestId('tema-claro')).toHaveTextContent('true')
    expect(screen.getByTestId('tema-escuro')).toHaveTextContent('false')
    expect(
      screen.getByRole('button', { name: 'Alternar tema' })
    ).toBeInTheDocument()
  })

  it('propaga a troca de tema do hook para o consumidor', async () => {
    renderCompositor()

    await userEvent.click(screen.getByRole('button', { name: 'Alternar tema' }))

    expect(screen.getByTestId('modo')).toHaveTextContent('modo:dark')
    expect(screen.getByTestId('tema-ativo')).toHaveTextContent('tema:dark')
    expect(screen.getByTestId('tema-claro')).toHaveTextContent('false')
    expect(screen.getByTestId('tema-escuro')).toHaveTextContent('true')
  })
})
