import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initWebVitals } from './web-vitals'

// Mock PARCIAL do módulo de analytics: o `shouldTrackPageView` REAL continua
// (o beacon o usa como gate) e só o identificador de visitante é falsificado.
// A referência do `vi.hoisted` sobrevive ao restoreMocks (que restaura a
// implementação da fábrica — ela lê a variável no momento da chamada).
const mocks = vi.hoisted(() => ({ visitorId: '' }))

vi.mock('@/analytics/page-view', async importOriginal => ({
  ...(await importOriginal<typeof import('@/analytics/page-view')>()),
  getVisitorId: vi.fn(() => mocks.visitorId)
}))

interface VitalMetric {
  name: string
  value: number
  rating?: string
}

const makeVitalsModule = () => {
  const registered: Array<
    [keyof typeof import('web-vitals'), (metric: VitalMetric) => void]
  > = []
  const module = {
    onLCP: (fn: (metric: VitalMetric) => void) =>
      registered.push(['onLCP', fn]),
    onCLS: (fn: (metric: VitalMetric) => void) =>
      registered.push(['onCLS', fn]),
    onINP: (fn: (metric: VitalMetric) => void) =>
      registered.push(['onINP', fn]),
    onFCP: (fn: (metric: VitalMetric) => void) =>
      registered.push(['onFCP', fn]),
    onTTFB: (fn: (metric: VitalMetric) => void) =>
      registered.push(['onTTFB', fn]),
    onATtribution: undefined
  } as unknown as typeof import('web-vitals')
  return { module, registered }
}

describe('initWebVitals', () => {
  const fetchMock = vi.fn(() =>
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
    mocks.visitorId = 'visitor-123456789'
  })

  it('registra as cinco métricas e envia beacon com source e visitante', async () => {
    const { module, registered } = makeVitalsModule()

    const sent = await initWebVitals('admin', () => Promise.resolve(module))

    expect(sent).toBe(true)
    expect(registered.map(([name]) => name)).toEqual([
      'onLCP',
      'onCLS',
      'onINP',
      'onFCP',
      'onTTFB'
    ])

    registered[0][1]({ name: 'LCP', value: 1234.5, rating: 'good' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit
    ]
    expect(url).toBe('https://api.example.com/api/vitals')
    expect(JSON.parse(String(init.body))).toMatchObject({
      source: 'admin',
      metric: 'LCP',
      value: 1234.5,
      rating: 'good',
      visitorId: 'visitor-123456789'
    })
  })

  it('não envia vital quando não há identificador de visitante', async () => {
    mocks.visitorId = ''
    const { module, registered } = makeVitalsModule()
    await initWebVitals('front', () => Promise.resolve(module))

    registered[0][1]({ name: 'LCP', value: 10 })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('import falhando vira ausência de dado, não erro na página', async () => {
    const sent = await initWebVitals('front', () =>
      Promise.reject(new Error('chunk fail'))
    )
    expect(sent).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('gate fechado (fora de produção sem a flag) não envia nada', async () => {
    vi.stubEnv('PORTFOLIO_ANALYTICS', '')
    const { module, registered } = makeVitalsModule()
    await initWebVitals('front', () => Promise.resolve(module))

    registered[0][1]({ name: 'LCP', value: 10 })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
