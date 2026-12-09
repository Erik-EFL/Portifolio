import { describe, expect, it } from 'vitest'
import { displayError } from './display-error'

describe('displayError', () => {
  it('devolve a mensagem do Error capturado', () => {
    expect(displayError(new Error('Servidor fora do ar'))).toBe(
      'Servidor fora do ar'
    )
  })

  it('trata subclasses de Error como qualquer outro erro', () => {
    expect(displayError(new TypeError('não é função'))).toBe('não é função')
    expect(displayError(new SyntaxError('JSON inválido'))).toBe('JSON inválido')
  })

  it('converte valores que não são Error no aviso genérico', () => {
    const naoErros: unknown[] = [
      'falha descrita em texto',
      null,
      undefined,
      42,
      false,
      Symbol('falha'),
      { message: 'parece um erro, mas não é' },
      ['falha'],
      () => {
        throw new Error('não deveria ser chamado')
      }
    ]

    for (const valor of naoErros) {
      expect(displayError(valor)).toBe('Unexpected request failure.')
    }
  })

  it('não usa o aviso genérico quando a mensagem do Error é vazia', () => {
    expect(displayError(new Error(''))).toBe('')
  })
})
