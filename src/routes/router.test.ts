import { describe, expect, it } from 'vitest'
import { routeTree } from './router'

describe('routes/router', () => {
  it('tem uma rota para cada página pública, com o coringa 404 por último', () => {
    const [layout, admin] = routeTree
    const paths = (layout.children ?? []).map(route => route.path)

    expect(paths).toEqual([
      '/',
      '/about',
      '/projects',
      '/skills',
      '/contact',
      '/contacts',
      '*'
    ])
    expect(admin?.path).toBe('/admin')
  })

  it('o layout público é o pai das rotas e o painel fica fora dele', () => {
    const [layout] = routeTree

    expect(layout.element).toBeDefined()
    expect(layout.children).toHaveLength(7)
    expect(routeTree[1].element).toBeDefined()
  })
})
