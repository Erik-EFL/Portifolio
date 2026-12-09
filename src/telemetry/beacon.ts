import { shouldTrackPageView } from '@/analytics/page-view'

/**
 * Reuso do gate do page-view: a lógica é a mesma (só mede em produção ou com
 * a flag `PORTFOLIO_ANALYTICS=on` ligada, respeita Do Not Track e exige API
 * configurada). Um switch só governa TODA a observabilidade do cliente —
 * env nova para ligar telemetria "de outro jeito" é convite a drift.
 */

export interface TelemetryEnvironment {
  isProduction: boolean
  isTrackingEnabled: boolean
  apiUrl: string
  doNotTrack: boolean
}

const isDoNotTrack = (): boolean =>
  typeof navigator !== 'undefined' &&
  (navigator.doNotTrack === '1' ||
    (navigator as Navigator & { msDoNotTrack?: string }).msDoNotTrack === '1')

/** Separada dos envios para poder testar o ambiente sem build de produção. */
export const readTelemetryEnvironment = (): TelemetryEnvironment => ({
  isProduction: import.meta.env.PROD === true,
  isTrackingEnabled: import.meta.env.PORTFOLIO_ANALYTICS === 'on',
  apiUrl: (import.meta.env.PORTFOLIO_ADMIN_API_URL ?? '').replace(/\/+$/, ''),
  doNotTrack: isDoNotTrack()
})

export const shouldSendTelemetry = (
  environment: TelemetryEnvironment
): boolean => shouldTrackPageView(environment)

const BEACON_TIMEOUT_MS = 4000

/**
 * Fire-and-forget igual ao pageview: telemetria nunca atrasa nem quebra a
 * página; todo erro (rede, CORS, validação) é engolido de propósito.
 */
export const postBeacon = async (
  route: string,
  payload: unknown
): Promise<boolean> => {
  const environment = readTelemetryEnvironment()
  if (!shouldSendTelemetry(environment)) return false

  try {
    const response = await fetch(`${environment.apiUrl}/api${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      // keepalive: o beacon costuma sair enquanto o visitante navega para
      // outra rota; sem isso o navegador pode cancelar a requisição.
      keepalive: true,
      signal: AbortSignal.timeout(BEACON_TIMEOUT_MS)
    })
    return response.ok
  } catch {
    return false
  }
}
