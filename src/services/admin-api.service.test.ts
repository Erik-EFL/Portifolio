import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AboutContent, LocalizedSection } from '@/@types/portfolio.entity'
import {
  AdminApiError,
  createRows,
  deleteRows,
  downloadResume,
  getAdminSession,
  getAnalytics,
  getResumeAvailability,
  getResumeUrl,
  getRow,
  getRows,
  updateRow,
  uploadResume
} from './admin-api.service'

// O token vem do serviço de auth, que é mockado inteiro: nenhum cliente
// supabase-js existe neste teste e nenhuma rede é tocada (fetch é stub global).
const { accessTokenMock } = vi.hoisted(() => ({ accessTokenMock: vi.fn() }))

vi.mock('@/services/supabase-auth.service', () => ({
  getSupabaseAccessToken: accessTokenMock
}))

// A base termina em /api (edge): as rotas são montadas por concatenação,
// inclusive a repetição /api/api que o router da function colapsa.
const API_BASE = 'https://supa.test/functions/v1/api'

const fetchMock = vi.fn()

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status })

const valorAbout: LocalizedSection<AboutContent>[] = [
  { language: 'ptBR', items: [{ description: ['Linha um'] }] },
  { language: 'enUS', items: [{ description: ['Line one'] }] }
]

const linhaAbout = { _id: 'row-1', key: 'about', value: valorAbout }

interface ChamadaFetch {
  url: string
  init: RequestInit & { headers: Headers; signal: AbortSignal }
}

const unicaChamada = (): ChamadaFetch => {
  expect(fetchMock).toHaveBeenCalledTimes(1)
  const [url, init] = fetchMock.mock.calls[0] as unknown as [
    string,
    RequestInit & { headers: Headers; signal: AbortSignal }
  ]
  return { url, init }
}

beforeEach(() => {
  fetchMock.mockReset()
  accessTokenMock.mockReset()
  accessTokenMock.mockResolvedValue('tok-vigente')
  vi.stubGlobal('fetch', fetchMock)
  // Base com barra final de propósito: o corte do /\/+$/ fica caracterizado
  // em todos os testes de URL deste arquivo.
  vi.stubEnv('PORTFOLIO_ADMIN_API_URL', `${API_BASE}/`)
})

describe('getRows', () => {
  it('lê as linhas no endpoint base e devolve as linhas parseadas', async () => {
    fetchMock.mockResolvedValue(jsonResponse([linhaAbout]))

    await expect(getRows()).resolves.toEqual([linhaAbout])

    const { url, init } = unicaChamada()
    expect(url).toBe(`${API_BASE}/api/rows`)
    expect(init.method).toBeUndefined()
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('falha com AdminApiError ao traduzir o envelope da function ({ error: { code, message } })', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { error: { code: 'ROWS_FAIL', message: 'Rows exploded' } },
        500
      )
    )

    await expect(getRows()).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 500,
      message: 'Rows exploded (ROWS_FAIL)'
    })
  })

  it('401/403 ganham o prefixo de autorização do servidor', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: 'ADMIN_NOT_ALLOWLISTED',
            message: 'Email is not allowlisted'
          }
        },
        403
      )
    )

    await expect(getRows()).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 403,
      message:
        'Server authorization denied this action: Email is not allowlisted (ADMIN_NOT_ALLOWLISTED)'
    })
  })

  it('corpo não-JSON degrada para a mensagem só de status', async () => {
    fetchMock.mockResolvedValue(new Response('boom', { status: 502 }))

    await expect(getRows()).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 502,
      message: 'Admin API request failed (502).'
    })
  })

  it('exceção de rede estoura do jeito que veio (não vira AdminApiError)', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(getRows()).rejects.toBeInstanceOf(TypeError)
    await expect(getRows()).rejects.toThrow('Failed to fetch')
  })

  it('sem PORTFOLIO_ADMIN_API_URL: erro de configuração e nenhuma chamada', async () => {
    vi.stubEnv('PORTFOLIO_ADMIN_API_URL', '')

    await expect(getRows()).rejects.toThrow(
      'Admin API is not configured: set PORTFOLIO_ADMIN_API_URL.'
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('getAdminSession', () => {
  it('envia Authorization Bearer e devolve email/role', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ email: 'admin@test.dev', role: 'authenticated' })
    )

    await expect(getAdminSession()).resolves.toEqual({
      email: 'admin@test.dev',
      role: 'authenticated'
    })

    const { url, init } = unicaChamada()
    expect(url).toBe(`${API_BASE}/api/session`)
    expect(init.headers.get('Authorization')).toBe('Bearer tok-vigente')
  })

  it('token vazio: erro antes de qualquer rede', async () => {
    accessTokenMock.mockResolvedValue('   ')

    await expect(getAdminSession()).rejects.toThrow(
      'Access token is missing or expired. Sign in again.'
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('token falho ganha o prefixo do serviço de API', async () => {
    accessTokenMock.mockRejectedValue(
      new Error('Sign in before making an admin request.')
    )

    await expect(getAdminSession()).rejects.toThrow(
      'Unable to obtain a valid Supabase access token. Sign in before making an admin request.'
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('401 volta como AdminApiError com a mensagem do servidor', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { error: { code: 'NO_AUTH', message: 'Bearer ausente' } },
        401
      )
    )

    await expect(getAdminSession()).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 401,
      message:
        'Server authorization denied this action: Bearer ausente (NO_AUTH)'
    })
  })

  it('corpo sem email/role string é rejeitado', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ email: 42, role: 'authenticated' })
    )

    await expect(getAdminSession()).rejects.toThrow(
      'The admin session API returned an invalid response.'
    )
  })
})

describe('getRow', () => {
  it('codifica o id na URL e devolve a linha com o _id do servidor', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ _id: 'srv-9', key: 'about', value: valorAbout })
    )

    await expect(getRow('a b&c')).resolves.toEqual({
      _id: 'srv-9',
      key: 'about',
      value: valorAbout
    })

    expect(unicaChamada().url).toBe(`${API_BASE}/api/rows/a%20b%26c`)
  })

  it('sem _id na resposta usa o id pedido', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ key: 'about', value: valorAbout })
    )

    await expect(getRow('id-local')).resolves.toEqual({
      _id: 'id-local',
      key: 'about',
      value: valorAbout
    })
  })

  it('resposta 2xx com seção inválida rejeita', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        _id: 'srv-9',
        key: 'about',
        value: [{ language: 'ptBR', items: [{ description: 'não-array' }] }]
      })
    )

    await expect(getRow('srv-9')).rejects.toThrow(
      'The row API response is invalid.'
    )
  })
})

describe('createRows', () => {
  it('POST com JSON, autenticação e as linhas criadas de volta', async () => {
    fetchMock.mockResolvedValue(jsonResponse([linhaAbout]))

    const carga = [{ key: 'about' as const, value: valorAbout }]
    await expect(createRows(carga)).resolves.toEqual([linhaAbout])

    const { url, init } = unicaChamada()
    expect(url).toBe(`${API_BASE}/api/rows`)
    expect(init.method).toBe('POST')
    expect(init.headers.get('Authorization')).toBe('Bearer tok-vigente')
    expect(init.headers.get('Content-Type')).toBe('application/json')
    expect(JSON.parse(String(init.body))).toEqual(carga)
  })

  it('corpo ilegível ou inválido devolve lista vazia (sem estourar)', async () => {
    const carga = [{ key: 'about' as const, value: valorAbout }]

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }))
    await expect(createRows(carga)).resolves.toEqual([])

    fetchMock.mockResolvedValueOnce(jsonResponse({ data: 'não-é-array' }))
    await expect(createRows(carga)).resolves.toEqual([])
  })

  it('400 vira AdminApiError com a mensagem do servidor', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ message: 'Section key inválido' }, 400)
    )

    await expect(
      createRows([{ key: 'about', value: valorAbout }])
    ).rejects.toMatchObject({ name: 'AdminApiError', status: 400 })
  })
})

describe('updateRow', () => {
  it('PUT com a linha no corpo e autenticação', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    await expect(
      updateRow({ _id: 'row-1', key: 'about', value: valorAbout })
    ).resolves.toBeUndefined()

    const { url, init } = unicaChamada()
    expect(url).toBe(`${API_BASE}/api/rows`)
    expect(init.method).toBe('PUT')
    expect(JSON.parse(String(init.body))).toEqual({
      _id: 'row-1',
      key: 'about',
      value: valorAbout
    })
    expect(init.headers.get('Authorization')).toBe('Bearer tok-vigente')
  })

  it('resposta diferente de 2xx vira AdminApiError', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ message: 'value inválido' }, 422)
    )

    await expect(
      updateRow({ _id: 'row-1', key: 'about', value: valorAbout })
    ).rejects.toBeInstanceOf(AdminApiError)
  })
})

describe('deleteRows', () => {
  it('DELETE com a lista de ids no corpo', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    await expect(deleteRows(['row-1', 'row-2'])).resolves.toBeUndefined()

    const { init } = unicaChamada()
    expect(init.method).toBe('DELETE')
    expect(JSON.parse(String(init.body))).toEqual(['row-1', 'row-2'])
    expect(init.headers.get('Authorization')).toBe('Bearer tok-vigente')
  })
})

describe('uploadResume', () => {
  it('POST do arquivo com Content-Type application/pdf e auth', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    const arquivo = new File(['%PDF-1.4'], 'cv.pdf', {
      type: 'application/pdf'
    })

    await expect(uploadResume('ptBR', arquivo)).resolves.toBeUndefined()

    const { url, init } = unicaChamada()
    expect(url).toBe(`${API_BASE}/api/resumes/ptBR`)
    expect(init.method).toBe('POST')
    expect(init.body).toBe(arquivo)
    expect(init.headers.get('Content-Type')).toBe('application/pdf')
    expect(init.headers.get('Authorization')).toBe('Bearer tok-vigente')
  })

  it('413 vira AdminApiError com a mensagem do servidor', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'too large' }, 413))
    const arquivo = new File(['%PDF-1.4'], 'cv.pdf')

    await expect(uploadResume('ptBR', arquivo)).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 413,
      message: 'too large'
    })
  })
})

describe('getResumeUrl', () => {
  it('monta a url do público com a base configurada', async () => {
    expect(getResumeUrl('enUS')).toBe(`${API_BASE}/api/resumes/enUS`)
  })

  it('devolve undefined sem API configurada', async () => {
    vi.stubEnv('PORTFOLIO_ADMIN_API_URL', '')

    expect(getResumeUrl('enUS')).toBeUndefined()
  })
})

describe('getResumeAvailability', () => {
  it('lê as disponibilidades dos currículos', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ptBR: true, enUS: false }))

    await expect(getResumeAvailability()).resolves.toEqual({
      ptBR: true,
      enUS: false
    })
  })

  it('corpo fora do contrato rejeita', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ptBR: 'sim', enUS: false }))

    await expect(getResumeAvailability()).rejects.toThrow(
      'The resume availability API returned an invalid response.'
    )
  })

  it('503 (config do servidor ausente) vem na mensagem do envelope', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: 'AUTHORIZATION_NOT_CONFIGURED' }, 503)
    )

    await expect(getResumeAvailability()).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 503,
      message: 'AUTHORIZATION_NOT_CONFIGURED'
    })
  })
})

describe('downloadResume', () => {
  const createObjectURLMock = vi.fn((_blob: Blob | MediaSource) => 'blob:mock')
  const revokeObjectURLMock = vi.fn()

  it('sem API configurada rejeita com a mensagem de configuração', async () => {
    vi.stubEnv('PORTFOLIO_ADMIN_API_URL', '')

    await expect(downloadResume('ptBR')).rejects.toThrow(
      'Resume downloads are not configured: set PORTFOLIO_ADMIN_API_URL.'
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('conteúdo não-PDF rejeita', async () => {
    fetchMock.mockResolvedValue(
      new Response('{"error":"x"}', {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    )

    await expect(downloadResume('ptBR')).rejects.toThrow(
      'The resume endpoint did not return a PDF.'
    )
  })

  it('baixa o PDF, clica o link e libera o objectURL depois', async () => {
    fetchMock.mockResolvedValue(
      new Response('%PDF-1.4', {
        status: 200,
        headers: { 'Content-Type': 'application/pdf' }
      })
    )
    window.URL.createObjectURL = createObjectURLMock
    window.URL.revokeObjectURL = revokeObjectURLMock

    vi.useFakeTimers()
    try {
      await downloadResume('ptBR')

      const baixado = createObjectURLMock.mock.calls[0][0] as Blob
      expect(baixado.type).toBe('application/pdf')
      expect(
        document.body.querySelectorAll('a[download="resume-ptBR.pdf"]')
      ).toHaveLength(0)

      vi.advanceTimersByTime(1000)
      expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:mock')
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('getAnalytics', () => {
  const resumo = {
    generatedAt: '2026-12-09T10:00:00Z',
    timeZone: 'UTC',
    days: [
      {
        date: '2026-12-08',
        views: 3,
        visitors: 2,
        paths: { home: 2 },
        languages: { ptBR: 3 }
      }
    ],
    totals: {
      views: 3,
      visitors: 2,
      paths: { home: 2 },
      languages: { ptBR: 3 },
      days: 1
    }
  }

  it('lê com ?days= na query e devolve o resumo parseado', async () => {
    fetchMock.mockResolvedValue(jsonResponse(resumo))

    await expect(getAnalytics(7)).resolves.toMatchObject({
      totals: { views: 3, visitors: 2, days: 1 }
    })

    const { url, init } = unicaChamada()
    expect(url).toBe(`${API_BASE}/api/analytics?days=7`)
    expect(init.headers.get('Authorization')).toBe('Bearer tok-vigente')
  })

  it('sem dias a rota não tem query', async () => {
    fetchMock.mockResolvedValue(jsonResponse(resumo))

    await expect(getAnalytics()).resolves.toBeDefined()
    expect(unicaChamada().url).toBe(`${API_BASE}/api/analytics`)
  })

  it('resposta inválida (days/totais fora do contrato) rejeita', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ days: {}, totals: {} }))

    await expect(getAnalytics()).rejects.toThrow(
      'The analytics API returned an invalid response.'
    )
  })

  it('falha 500 preserva o envelope da function', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { error: { code: 'ANALYTICS_FAIL', message: 'No metrics' } },
        500
      )
    )

    await expect(getAnalytics()).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 500,
      message: 'No metrics (ANALYTICS_FAIL)'
    })
  })
})
