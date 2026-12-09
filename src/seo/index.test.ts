import { describe, expect, it } from 'vitest'
import * as barrel from './index'
import * as pageMeta from './page-meta'
import { usePageMeta } from './use-page-meta'

describe('seo/index (exports públicos)', () => {
  it('reexporta toda a API pública de seo', () => {
    expect(Object.keys(barrel).sort()).toEqual(
      [
        'SITE_NAME',
        'SITE_URL',
        'absoluteUrl',
        'applyPageMeta',
        'usePageMeta'
      ].sort()
    )
  })

  it('exporta os mesmos valores dos módulos de origem', () => {
    expect(barrel.SITE_NAME).toBe(pageMeta.SITE_NAME)
    expect(barrel.SITE_URL).toBe(pageMeta.SITE_URL)
    expect(barrel.absoluteUrl).toBe(pageMeta.absoluteUrl)
    expect(barrel.applyPageMeta).toBe(pageMeta.applyPageMeta)
    expect(barrel.usePageMeta).toBe(usePageMeta)
  })
})
