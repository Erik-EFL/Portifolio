import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AdminAuthUser } from '@/services/supabase-auth.service'

// A store conversa direto com o serviço de auth: o módulo é mockado em
// nível de arquivo — o cliente supabase-js real nunca é construído.
const { subscribeSupabaseAuthMock, clearSupabaseAuthSessionMock } = vi.hoisted(
  () => ({
    subscribeSupabaseAuthMock: vi.fn(),
    clearSupabaseAuthSessionMock: vi.fn()
  })
)

vi.mock('@/services/supabase-auth.service', () => ({
  subscribeSupabaseAuth: subscribeSupabaseAuthMock,
  clearSupabaseAuthSession: clearSupabaseAuthSessionMock
}))

let emitir: (user: AdminAuthUser | null) => void

// A store assina os eventos no momento da criação (import): resetModules +
// import dinâmico isolam cada caso com uma store nova.
const carregarStore = async () => {
  vi.resetModules()
  const modulo = await import('./admin-auth.store')
  return modulo.useAdminAuthStore
}

const usuarioAdmin = (): AdminAuthUser => ({
  uid: 'u-1',
  email: 'admin@test.dev'
})

beforeEach(() => {
  subscribeSupabaseAuthMock.mockReset()
  clearSupabaseAuthSessionMock.mockReset()
  clearSupabaseAuthSessionMock.mockResolvedValue(undefined)
  emitir = () => undefined
  subscribeSupabaseAuthMock.mockImplementation(
    (cb: (user: AdminAuthUser | null) => void) => {
      emitir = cb
      return () => undefined
    }
  )
})

describe('useAdminAuthStore', () => {
  it('assina os eventos do servidor uma única vez na criação e começa vazio', async () => {
    const store = await carregarStore()

    expect(store.getState().user).toBeNull()
    expect(subscribeSupabaseAuthMock).toHaveBeenCalledTimes(1)
    expect(subscribeSupabaseAuthMock.mock.calls[0][0]).toBeTypeOf('function')
  })

  it('hidrata o usuário quando o evento de sessão chega (INITIAL_SESSION/SIGNED_IN)', async () => {
    const store = await carregarStore()

    emitir(usuarioAdmin())

    expect(store.getState().user).toEqual(usuarioAdmin())
  })

  it('SIGNED_OUT (evento null) limpa o usuário com transição observável', async () => {
    const store = await carregarStore()
    const transicoes: Array<{
      de: AdminAuthUser | null
      para: AdminAuthUser | null
    }> = []
    store.subscribe((state, anterior) =>
      transicoes.push({ de: anterior.user, para: state.user })
    )

    emitir(usuarioAdmin())
    emitir(null)

    expect(store.getState().user).toBeNull()
    expect(transicoes).toEqual([
      { de: null, para: usuarioAdmin() },
      { de: usuarioAdmin(), para: null }
    ])
  })

  it('setUser define o usuário sem passar pelo servidor', async () => {
    const store = await carregarStore()

    store.getState().setUser(usuarioAdmin())

    expect(store.getState().user).toEqual(usuarioAdmin())
  })

  it('signOut zera o usuário local e desconecta a sessão no serviço', async () => {
    const store = await carregarStore()
    store.getState().setUser(usuarioAdmin())

    store.getState().signOut()

    expect(store.getState().user).toBeNull()
    expect(clearSupabaseAuthSessionMock).toHaveBeenCalledTimes(1)
  })

  it('segue utilizável quando a assinatura falha (envs ausentes no import)', async () => {
    subscribeSupabaseAuthMock.mockImplementation(() => {
      throw new Error(
        'Supabase Auth is not configured: set PORTFOLIO_SUPABASE_URL and PORTFOLIO_SUPABASE_ANON_KEY.'
      )
    })

    const store = await carregarStore()

    expect(store.getState().user).toBeNull()
    store.getState().setUser(usuarioAdmin())
    expect(store.getState().user).toEqual(usuarioAdmin())
  })
})
