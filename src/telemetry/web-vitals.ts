import { getVisitorId } from '@/analytics/page-view'
import { postBeacon } from './beacon'
import { telemetryPath, type TelemetrySource } from './capture'

/**
 * Core Web Vitals de navegação real → POST /vitals.
 *
 * O registro é dinâmico (`import('web-vitals')`): as métricas saem em chunks
 * leves e um import falhando não pode quebrar a página — vira só ausência de
 * dado. O visitorId é o mesmo hash anônimo da contagem de acessos.
 */

interface VitalMetric {
  name: string
  value: number
  rating?: string
}

type VitalsModule = typeof import('web-vitals')

const sendVital = (metric: VitalMetric): void => {
  // O endpoint exige visitorId (padrão do contrato de telemetria): sem hash
  // anônimo não adianta enviar — a validação recusaria.
  const visitorId = getVisitorId()
  if (!visitorId) return

  void postBeacon('/vitals', {
    source,
    metric: metric.name,
    value: metric.value,
    rating: metric.rating,
    path:
      typeof window !== 'undefined'
        ? telemetryPath(window.location.pathname)
        : undefined,
    visitorId
  })
}

let source: TelemetrySource = 'front'

const loadWebVitals = (load: () => Promise<VitalsModule>): Promise<boolean> =>
  // .catch: um chunk que falha (bloqueado, offline) é apenas ausência de dado,
  // nunca um erro visível para a página.
  load()
    .then(vitals => {
      // As cinco métricas: cada uma reporta quando estiver pronta (INP/LCP
      // podem observar além do load — o registro fica vivo).
      vitals.onLCP(sendVital)
      vitals.onCLS(sendVital)
      vitals.onINP(sendVital)
      vitals.onFCP(sendVital)
      vitals.onTTFB(sendVital)
      return true
    })
    .catch(() => false)

/** Separada do registro para o teste injetar o módulo falsificado. */
export const initWebVitals = (
  telemetrySource: TelemetrySource = 'front',
  load: () => Promise<VitalsModule> = () => import('web-vitals')
): Promise<boolean> => {
  source = telemetrySource
  return loadWebVitals(load)
}
