import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InlineInput, LevelPicker } from './Admin.fields'
import { LEVEL_MAX } from './Admin.utils'

describe('Admin / LevelPicker', () => {
  it('renderiza uma barra por nível e o valor atual da escala', () => {
    render(
      <LevelPicker
        value={4}
        label='React'
        disabled={false}
        onChange={() => undefined}
      />
    )

    expect(screen.getAllByRole('button')).toHaveLength(LEVEL_MAX)
    expect(screen.getByText('4/5')).toBeInTheDocument()
  })

  it('arredonda e limita o valor dentro da escala', () => {
    render(
      <>
        <LevelPicker
          value={9}
          label='Acima do teto'
          disabled={false}
          onChange={() => undefined}
        />
        <LevelPicker
          value={2.4}
          label='Fracionário'
          disabled={false}
          onChange={() => undefined}
        />
        <LevelPicker
          value={-2}
          label='Abaixo da escala'
          disabled={false}
          onChange={() => undefined}
        />
      </>
    )

    expect(screen.getByText('5/5')).toBeInTheDocument()
    expect(screen.getByText('2/5')).toBeInTheDocument()
    expect(screen.getByText('0/5')).toBeInTheDocument()
  })

  it('clique numa barra menor que o atual escolhe aquele nível', async () => {
    const onChange = vi.fn()

    render(
      <LevelPicker
        value={1}
        label='React'
        disabled={false}
        onChange={onChange}
      />
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'React: nível 4 de 5' })
    )

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(4)
  })

  it('clique na barra do nível atual volta um nível', async () => {
    const onChange = vi.fn()

    render(
      <LevelPicker
        value={4}
        label='React'
        disabled={false}
        onChange={onChange}
      />
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'React: nível 4 de 5' })
    )

    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('nível parcial pressiona só as barras atingidas', () => {
    render(
      <LevelPicker
        value={3}
        label='React'
        disabled={false}
        onChange={() => undefined}
      />
    )

    const barras = screen.getAllByRole('button')
    const pressionadas = barras.filter(
      barra => barra.getAttribute('aria-pressed') === 'true'
    )

    expect(pressionadas).toHaveLength(3)
    expect(barras[LEVEL_MAX - 1]).toHaveAttribute('aria-pressed', 'false')
    expect(barras[LEVEL_MAX - 1]).toHaveAttribute('title', 'Nível 5 de 5')
  })

  it('escala cheia pressiona todas as barras e marca o valor', () => {
    render(
      <LevelPicker
        value={5}
        label='React'
        disabled={false}
        onChange={() => undefined}
      />
    )

    screen
      .getAllByRole('button')
      .forEach(barra => expect(barra).toHaveAttribute('aria-pressed', 'true'))
    // com vitest as classes de módulo vêm empacotadas com hash: procurar a
    // classe no atributo em vez de igualdade exata com toHaveClass
    expect(screen.getByText('5/5').closest('span')?.className).toContain(
      'gaugeValueFull'
    )
  })

  it('não deixa clicar quando disabled', async () => {
    const onChange = vi.fn()

    render(<LevelPicker value={2} label='React' disabled onChange={onChange} />)

    screen.getAllByRole('button').forEach(barra => expect(barra).toBeDisabled())
    await userEvent.click(
      screen.getByRole('button', { name: 'React: nível 4 de 5' })
    )

    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('Admin / InlineInput', () => {
  it('renderiza valor, rótulo acessível e placeholder', () => {
    render(
      <InlineInput
        value='Texto salvo'
        label='Nome da seção'
        disabled={false}
        placeholder='Nome'
        onChange={() => undefined}
      />
    )

    const campo = screen.getByLabelText('Nome da seção')

    expect(campo).toHaveValue('Texto salvo')
    expect(campo).toHaveAttribute('placeholder', 'Nome')
  })

  it('emite o texto digitado e atualiza o pai (uso com estado)', async () => {
    const ComEstado = () => {
      const [valor, setValor] = useState('')

      return (
        <InlineInput
          value={valor}
          label='Link'
          disabled={false}
          onChange={setValor}
        />
      )
    }

    render(<ComEstado />)

    const campo = screen.getByLabelText('Link')
    await userEvent.type(campo, '/skills')

    expect(campo).toHaveValue('/skills')
  })

  it('não aceita digitação quando disabled', async () => {
    const onChange = vi.fn()

    render(
      <InlineInput value='Fechado' label='Link' disabled onChange={onChange} />
    )

    await userEvent.type(screen.getByLabelText('Link'), 'x')

    expect(screen.getByLabelText('Link')).toHaveValue('Fechado')
    expect(onChange).not.toHaveBeenCalled()
  })
})
