import { postBeacon } from './beacon'

/**
 * Captura de erros do cliente (front e painel) → POST /errors.
 *
 * Defesas contra o próprio mecanismo de relatório:
 * - deduque/throttle por fingerprint (mesmo erro não vira tempestade);
 * - teto por sessão; o gate de produção fica no `postBeacon`.
 * O código deve rodar SEM LANÇAR: um erro dentro do handler de erro é loop.
 */

export type TelemetrySource = 'front' | 'admin'

export interface CaptureMeta {
  path?: string
  extra?: Record<string, unknown>
}

const THROTTLE_MS = 5 * 60 * 1000
const MAX_REPORTS_PER_SESSION = 20

interface CaptureState {
  sentCount: number
  lastAt: number | undefined
  now: number
}

/** Separada do envio para testar as regras sem rede. */
export const shouldCapture = (state: CaptureState): boolean =>
  state.sentCount < MAX_REPORTS_PER_SESSION &&
  (state.lastAt === undefined || state.now - state.lastAt >= THROTTLE_MS)

let source: TelemetrySource = 'front'
let sentCount = 0
let installed = false
const lastSentAt = new Map<string, number>()

export const setTelemetrySource = (next: TelemetrySource): void => {
  source = next
}

interface DescribedError {
  name: string
  message: string
  stack?: string
}

const describeError = (error: unknown): DescribedError => {
  if (error instanceof Error) {
    return {
      name: error.name || 'Error',
      message: error.message || String(error),
      stack: error.stack
    }
  }
  if (typeof error === 'string' && error.trim()) {
    return { name: 'Error', message: error.slice(0, 2_000) }
  }
  const message =
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
      ? (error as { message: string }).message
      : String(error ?? 'Unknown error')
  return {
    name: 'UnknownError',
    message: message.slice(0, 2_000) || 'Unknown error'
  }
}

const fingerprintKey = (name: string, message: string): string =>
  `${source}|${name}|${message.slice(0, 160)}`

export const captureError = (error: unknown, meta?: CaptureMeta): void => {
  try {
    const described = describeError(error)
    const key = fingerprintKey(described.name, described.message)
    const now = Date.now()

    if (!shouldCapture({ sentCount, lastAt: lastSentAt.get(key), now })) return
    sentCount += 1
    lastSentAt.set(key, now)

    void postBeacon('/errors', {
      source,
      name: described.name,
      message: described.message,
      stack: described.stack,
      path: meta?.path,
      extra: meta?.extra
    })
  } catch {
    // silencioso por desenho: relatar um erro não pode virar ele mesmo
  }
}

/**
 * Rota da página no momento do erro: o pathname do浏览器 vem com o basename
 * (`/Portifolio/admin`) — o prefixo sai antes de etiquetar.
 */
export const telemetryPath = (
  pathname: string,
  baseUrl: string = import.meta.env.BASE_URL
): string => {
  const base = baseUrl.replace(/\/+$/, '')
  const route =
    base && (pathname === base || pathname.startsWith(`${base}/`))
      ? pathname.slice(base.length)
      : pathname
  const normalized = route.startsWith('/') ? route : `/${route}`
  return normalized.slice(0, 210)
}

let errorHandler: ((event: ErrorEvent) => void) | undefined
let rejectionHandler: ((event: PromiseRejectionEvent) => void) | undefined

/**
 * Instala os listeners globais. Idempotente: chamar uma única vez no
 * bootstrap da SPA (main.tsx), nunca por componente montado.
 */
export const initTelemetry = (
  telemetrySource: TelemetrySource = 'front'
): void => {
  source = telemetrySource
  if (installed || typeof window === 'undefined') return
  installed = true

  errorHandler = event => {
    // Erros de recurso (imagem/stylesheet) não têm `error` no evento: só o
    // erro de script real interessa — relatar recurso quebrado seria ruído.
    if (event.error) {
      captureError(event.error, {
        path: telemetryPath(window.location.pathname)
      })
    }
  }
  rejectionHandler = event => {
    captureError(event.reason ?? 'Unhandled rejection', {
      path: telemetryPath(window.location.pathname)
    })
  }

  window.addEventListener('error', errorHandler as EventListener)
  window.addEventListener(
    'unhandledrejection',
    rejectionHandler as EventListener
  )
}

/** Só para teste: descarrega o estado e desinstala os listeners. */
export const resetTelemetry = (): void => {
  if (errorHandler) {
    window.removeEventListener('error', errorHandler as EventListener)
    errorHandler = undefined
  }
  if (rejectionHandler) {
    window.removeEventListener(
      'unhandledrejection',
      rejectionHandler as EventListener
    )
    rejectionHandler = undefined
  }
  installed = false
  sentCount = 0
  lastSentAt.clear()
}
