import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  captureError,
  initTelemetry,
  resetTelemetry,
  setTelemetrySource,
  shouldCapture,
  telemetryPath
} from './capture'

describe('shouldCapture', () => {
  const MINUTE = 60 * 1000
  const now = 1_000_000

  it('permite dentro do teto da sessão e do throttle', () => {
    expect(shouldCapture({ sentCount: 0, lastAt: undefined, now })).toBe(true)
    // Fingerprint novo (sem registro anterior) respeita só o teto global:
    expect(shouldCapture({ sentCount: 19, lastAt: undefined, now })).toBe(true)
    expect(shouldCapture({ sentCount: 20, lastAt: undefined, now })).toBe(false)
    // Mesmo fingerprint antes da janela de 5 min é bloqueado…
    expect(
      shouldCapture({ sentCount: 0, lastAt: now, now: now + 4 * MINUTE })
    ).toBe(false)
    // …e liberado depois.
    expect(
      shouldCapture({ sentCount: 0, lastAt: now, now: now + 5 * MINUTE })
    ).toBe(true)
  })
})

describe('telemetryPath', () => {
  it('descarta o basename do GitHub Pages antes de etiquetar', () => {
    expect(telemetryPath('/Portifolio/admin', '/Portifolio/')).toBe('/admin')
    expect(telemetryPath('/Portifolio/', '/Portifolio/')).toBe('/')
    expect(telemetryPath('/admin')).toBe('/admin')
    expect(telemetryPath('admin')).toBe('/admin')
  })

  it('limita o comprimento da etiqueta', () => {
    expect(telemetryPath(`/${'a'.repeat(400)}`).length).toBe(210)
  })
})

describe('captureError', () => {
  type FetchStub = (url: string, init?: RequestInit) => Promise<Response>
  const fetchMock = vi.fn<FetchStub>(() =>
    Promise.resolve(new Response(null, { status: 204 }))
  )

  beforeEach(() => {
    fetchMock.mockClear()
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response(null, { status: 204 }))
    )
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('PORTFOLIO_ADMIN_API_URL', 'https://api.example.com')
    vi.stubEnv('PORTFOLIO_ANALYTICS', 'on')
    resetTelemetry()
  })

  afterEach(() => {
    resetTelemetry()
  })

  const sentBodies = (): Record<string, unknown>[] =>
    fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)))

  it('descreve e envia o erro com source, rota e stack', () => {
    setTelemetrySource('admin')
    captureError(new Error('save falhou'), {
      path: '/admin',
      extra: { kind: 'mutation' }
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const body = sentBodies()[0]
    expect(body).toMatchObject({
      source: 'admin',
      name: 'Error',
      message: 'save falhou',
      path: '/admin',
      extra: { kind: 'mutation' }
    })
    expect(body.stack).toBeDefined()
  })

  it('throttle por fingerprint: erro repetido seguido não é reenviado', () => {
    setTelemetrySource('front')
    captureError(new Error('mesmo erro'))
    captureError(new Error('mesmo erro'))
    expect(fetchMock).toHaveBeenCalledTimes(1)

    captureError(new Error('erro diferente'))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('não envia quando o gate desliga (fora de produção sem a flag)', () => {
    vi.stubEnv('PORTFOLIO_ANALYTICS', '')
    captureError(new Error('silencioso'))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('descreve objetos com message e strings cruas sem lançar', () => {
    setTelemetrySource('front')
    captureError({ message: 'objeto estranho' })
    captureError('texto cru')
    captureError(undefined)

    const bodies = sentBodies()
    expect(bodies).toHaveLength(3)
    expect(bodies[0]).toMatchObject({
      name: 'UnknownError',
      message: 'objeto estranho'
    })
    expect(bodies[1]).toMatchObject({ name: 'Error', message: 'texto cru' })
    expect(bodies[2]).toMatchObject({
      name: 'UnknownError',
      message: 'Unknown error'
    })
  })
})

describe('initTelemetry', () => {
  type FetchStub = (url: string, init?: RequestInit) => Promise<Response>
  const fetchMock = vi.fn<FetchStub>(() =>
    Promise.resolve(new Response(null, { status: 204 }))
  )

  beforeEach(() => {
    fetchMock.mockClear()
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response(null, { status: 204 }))
    )
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('PORTFOLIO_ADMIN_API_URL', 'https://api.example.com')
    vi.stubEnv('PORTFOLIO_ANALYTICS', 'on')
    resetTelemetry()
  })

  afterEach(() => {
    resetTelemetry()
  })

  it('instala listeners idempotentes e relata erro de script de window', () => {
    initTelemetry('front')
    initTelemetry('front') // idempotente: sem segundo par de listeners

    window.dispatchEvent(
      new ErrorEvent('error', { error: new Error('script quebrou') })
    )
    expect(fetchMock.mock.calls).toHaveLength(1)
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body))
    expect(body.message).toBe('script quebrou')

    // Erro de recurso (sem `error` no evento) não é relatado:
    window.dispatchEvent(new ErrorEvent('error', { message: 'Script error.' }))
    expect(fetchMock.mock.calls).toHaveLength(1)

    // Depois do reset, reinstalar volta a capturar (não fica travado):
    resetTelemetry()
    initTelemetry('front')
    window.dispatchEvent(
      new ErrorEvent('error', { error: new Error('de novo') })
    )
    expect(fetchMock.mock.calls).toHaveLength(2)
  })

  it('relata unhandledrejection com a razão', () => {
    initTelemetry('front')

    const event = new Event('unhandledrejection') as PromiseRejectionEvent
    Object.defineProperty(event, 'reason', {
      value: new Error('promise rejeitada')
    })
    window.dispatchEvent(event)

    expect(fetchMock.mock.calls).toHaveLength(1)
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body))
    expect(body.message).toBe('promise rejeitada')
  })
})
