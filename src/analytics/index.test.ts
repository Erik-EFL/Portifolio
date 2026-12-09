import { describe, expect, it } from 'vitest'
import * as barrel from './index'
import * as analyticsSummary from './analytics-summary'
import * as pageView from './page-view'
import { usePageView } from './use-page-view'

describe('analytics/index (exports públicos)', () => {
  it('reexporta toda a API pública de analytics', () => {
    expect(Object.keys(barrel).sort()).toEqual(
      [
        'ANALYTICS_PATHS',
        'getVisitorId',
        'parseAnalyticsSummary',
        'resolveAnalyticsPath',
        'shouldTrackPageView',
        'trackPageView',
        'usePageView'
      ].sort()
    )
  })

  it('exporta os mesmos valores dos módulos de origem', () => {
    expect(barrel.ANALYTICS_PATHS).toBe(pageView.ANALYTICS_PATHS)
    expect(barrel.getVisitorId).toBe(pageView.getVisitorId)
    expect(barrel.resolveAnalyticsPath).toBe(pageView.resolveAnalyticsPath)
    expect(barrel.shouldTrackPageView).toBe(pageView.shouldTrackPageView)
    expect(barrel.trackPageView).toBe(pageView.trackPageView)
    expect(barrel.parseAnalyticsSummary).toBe(
      analyticsSummary.parseAnalyticsSummary
    )
    expect(barrel.usePageView).toBe(usePageView)
  })
})
