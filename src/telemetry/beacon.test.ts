import { beforeEach, describe, expect, it, vi } from 'vitest'
import { postBeacon, shouldSendTelemetry } from './beacon'

describe('shouldSendTelemetry', () => {
  const base = {
    isProduction: true,
    isTrackingEnabled: false,
    apiUrl: 'https://api.example.com',
    doNotTrack: false
  }

  it('segue as mesmas regras do page-view (produção, flag, DNT e API)', () => {
    expect(shouldSendTelemetry(base)).toBe(true)
    expect(shouldSendTelemetry({ ...base, isProduction: false })).toBe(false)
    expect(
      shouldSendTelemetry({
        ...base,
        isProduction: false,
        isTrackingEnabled: true
      })
    ).toBe(true)
    expect(shouldSendTelemetry({ ...base, doNotTrack: true })).toBe(false)
    expect(shouldSendTelemetry({ ...base, apiUrl: '' })).toBe(false)
  })
})

describe('postBeacon', () => {
  const fetchMock = vi.fn(() =>
    Promise.resolve(new Response(null, { status: 204 }))
  )

  beforeEach(() => {
    fetchMock.mockClear()
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response(null, { status: 204 }))
    )
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('PORTFOLIO_ADMIN_API_URL', 'https://api.example.com/')
    vi.stubEnv('PORTFOLIO_ANALYTICS', 'on')
  })

  it('envia POST JSON com keepalive para a rota pedida', async () => {
    const sent = await postBeacon('/errors', { source: 'front', message: 'x' })

    expect(sent).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit & { keepalive?: boolean }
    ]
    expect(url).toBe('https://api.example.com/api/errors')
    expect(init.method).toBe('POST')
    expect(init.keepalive).toBe(true)
    expect(JSON.parse(String(init.body))).toEqual({
      source: 'front',
      message: 'x'
    })
  })

  it('responde false sem lançar quando o fetch falha ou o servidor recusa', async () => {
    fetchMock.mockImplementationOnce(() => Promise.reject(new Error('offline')))
    await expect(postBeacon('/vitals', {})).resolves.toBe(false)

    fetchMock.mockImplementationOnce(() =>
      Promise.resolve(new Response(null, { status: 400 }))
    )
    await expect(postBeacon('/vitals', {})).resolves.toBe(false)
  })

  it('não envia nada quando o gate desliga (fora de produção sem a flag)', async () => {
    vi.stubEnv('PORTFOLIO_ANALYTICS', '')
    const sent = await postBeacon('/errors', { source: 'front' })

    expect(sent).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
