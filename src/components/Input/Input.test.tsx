import { describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@/test/utils'
import { Input } from './Input'

/**
 * Input é um <input> fino sobre StyledInput: repassa type/name/id, classe,
 * aria-label/aria-required, checked e onChange. NÃO repassa value e disabled
 * (não existem na interface) — documentado nas notas da tarefa.
 */
describe('components/Input', () => {
  it('repassa type, name, id e classe extra', () => {
    const { container } = renderWithProviders(
      <Input type='text' id='busca' name='busca' classNew='classe-extra' />
    )

    const input = container.querySelector('input') as HTMLInputElement
    expect(input.type).toBe('text')
    expect(input.name).toBe('busca')
    expect(input.id).toBe('busca')
    expect(input).toHaveClass('classe-extra')
  })

  it('repassa aria-label e aria-required', () => {
    renderWithProviders(
      <Input type='text' ariaLabel='Buscar projetos' ariaRequired />
    )

    expect(
      screen.getByRole('textbox', { name: 'Buscar projetos' })
    ).toHaveAttribute('aria-required', 'true')
  })

  it('checkbox controlado: checked reflete e onChange dispara no clique', async () => {
    const usuario = userEvent.setup()
    const aoMudar = vi.fn()
    const { container } = renderWithProviders(
      <Input
        type='checkbox'
        name='idioma'
        checked
        onChange={aoMudar}
        ariaLabel='pt-BR / en-US'
      />
    )

    const checkbox = container.querySelector('input') as HTMLInputElement
    expect(checkbox.checked).toBe(true)

    await usuario.click(checkbox)

    expect(aoMudar).toHaveBeenCalledTimes(1)
    expect(aoMudar.mock.calls[0][0].target.name).toBe('idioma')
    // controlado: o valor só muda se o dono do estado mudar a prop
    expect(checkbox.checked).toBe(true)
  })

  it('sem checked, o clique dispara onChange mas o DOM continua desmarcado', async () => {
    const usuario = userEvent.setup()
    const aoMudar = vi.fn()
    const { container } = renderWithProviders(
      <Input type='checkbox' checked={false} onChange={aoMudar} />
    )

    const checkbox = container.querySelector('input') as HTMLInputElement
    expect(checkbox.checked).toBe(false)

    await usuario.click(checkbox)

    expect(aoMudar).toHaveBeenCalledTimes(1)
    expect(checkbox.checked).toBe(false)
  })
})
