import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest'
import type { AdminAuthUser } from './supabase-auth.service'

// createClient é mockado em nível de módulo: nenhum código real do
// @supabase/supabase-js carrega (e nenhuma rede é tocada).
const { createClientMock } = vi.hoisted(() => ({ createClientMock: vi.fn() }))

vi.mock('@supabase/supabase-js', () => ({ createClient: createClientMock }))

interface AuthApiMock {
  signInWithPassword: Mock
  getSession: Mock
  refreshSession: Mock
  signOut: Mock
  onAuthStateChange: Mock
}

let authApi: AuthApiMock

const CHAVE_ESPELHO = 'portfolio.supabase-auth-session'

// O serviço cacheia o cliente em variável de módulo: cada caso recarrega o
// módulo para começar sem cliente (vi.resetModules antes do import).
const carregarServico = async () => {
  vi.resetModules()
  return import('./supabase-auth.service')
}

const usuarioAdmin = (): AdminAuthUser => ({
  uid: 'u-1',
  email: 'admin@test.dev'
})

const segundosFuturos = (segundos: number) =>
  Math.floor(Date.now() / 1000) + segundos

const responderSignInOk = (
  usuario: { id: string; email: string | null } = {
    id: 'u-1',
    email: 'admin@test.dev'
  }
) => {
  authApi.signInWithPassword.mockResolvedValue({
    data: { user: usuario, session: { user: usuario } },
    error: null
  })
}

const capturarListener = () => {
  let listener: ((evento: string, sessao: unknown) => void) | undefined
  const unsubscribe = vi.fn()
  authApi.onAuthStateChange.mockImplementation(
    (cb: (evento: string, sessao: unknown) => void) => {
      listener = cb
      return { data: { subscription: { unsubscribe } } }
    }
  )
  return {
    emitir: (evento: string, sessao: unknown) => listener?.(evento, sessao),
    unsubscribe
  }
}

beforeEach(() => {
  createClientMock.mockReset()
  authApi = {
    signInWithPassword: vi.fn(),
    getSession: vi.fn(),
    refreshSession: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChange: vi.fn()
  }
  createClientMock.mockReturnValue({ auth: authApi })
  vi.stubEnv('PORTFOLIO_SUPABASE_URL', 'https://supa.test')
  vi.stubEnv('PORTFOLIO_SUPABASE_ANON_KEY', 'anon-chave')
})

describe('cliente supabase', () => {
  it('cria o cliente uma única vez por módulo, com url e anonKey', async () => {
    responderSignInOk()
    authApi.getSession.mockResolvedValue({
      data: {
        session: { access_token: 'tok-1', expires_at: segundosFuturos(900) }
      }
    })
    const servico = await carregarServico()

    await servico.signInWithEmailPassword('admin@test.dev', 'secreta')
    await servico.getSupabaseAccessToken()
    await servico.getSupabaseAccessToken()

    expect(createClientMock).toHaveBeenCalledTimes(1)
    expect(createClientMock).toHaveBeenCalledWith(
      'https://supa.test',
      'anon-chave'
    )
  })
})

describe('signInWithEmailPassword', () => {
  it('devolve o usuário, salva o espelho e apara o e-mail', async () => {
    responderSignInOk()
    const servico = await carregarServico()

    const usuario = await servico.signInWithEmailPassword(
      ' admin@test.dev ',
      'secreta'
    )

    expect(usuario).toEqual(usuarioAdmin())
    expect(authApi.signInWithPassword).toHaveBeenCalledWith({
      email: 'admin@test.dev',
      password: 'secreta'
    })
    expect(servico.getStoredAdminUser()).toEqual(usuarioAdmin())
    expect(window.sessionStorage.getItem(CHAVE_ESPELHO)).toBe(
      JSON.stringify(usuarioAdmin())
    )
  })

  it('cai no session.user quando data.user vem vazio', async () => {
    authApi.signInWithPassword.mockResolvedValue({
      data: {
        user: null,
        session: { user: { id: 'u-2', email: 'sessao@x.dev' } }
      },
      error: null
    })
    const servico = await carregarServico()

    await expect(
      servico.signInWithEmailPassword('sessao@x.dev', 'secreta')
    ).resolves.toEqual({ uid: 'u-2', email: 'sessao@x.dev' })
  })

  it('falha quando a resposta não traz usuário nenhum', async () => {
    authApi.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: null
    })
    const servico = await carregarServico()

    await expect(
      servico.signInWithEmailPassword('admin@test.dev', 'secreta')
    ).rejects.toThrow('Supabase Authentication did not return a user.')
  })

  it('falha quando a conta não tem e-mail', async () => {
    responderSignInOk({ id: 'u-3', email: null })
    const servico = await carregarServico()

    await expect(
      servico.signInWithEmailPassword('admin@test.dev', 'secreta')
    ).rejects.toThrow('The signed-in account has no email address.')
  })

  it('traduz erro conhecido de credenciais inválidas', async () => {
    authApi.signInWithPassword.mockRejectedValue({
      message: 'Invalid login credentials'
    })
    const servico = await carregarServico()

    await expect(
      servico.signInWithEmailPassword('admin@test.dev', 'errada')
    ).rejects.toThrow('Email or password is incorrect.')
  })

  it('traduz erro de limite de requisições', async () => {
    authApi.signInWithPassword.mockRejectedValue({
      message: 'Too many requests'
    })
    const servico = await carregarServico()

    await expect(
      servico.signInWithEmailPassword('admin@test.dev', 'qualquer')
    ).rejects.toThrow('Too many attempts. Try again in a few minutes.')
  })

  it('mantém a mensagem original de um erro Error desconhecido', async () => {
    authApi.signInWithPassword.mockRejectedValue(new Error('boom enigmatico'))
    const servico = await carregarServico()

    await expect(
      servico.signInWithEmailPassword('admin@test.dev', 'secreta')
    ).rejects.toThrow('boom enigmatico')
  })

  it('mascara erro não estruturado (objeto sem mensagem útil)', async () => {
    authApi.signInWithPassword.mockRejectedValue({ code: 42 })
    const servico = await carregarServico()

    await expect(
      servico.signInWithEmailPassword('admin@test.dev', 'secreta')
    ).rejects.toThrow('Supabase Authentication failed.')
  })
})

describe('getSupabaseAccessToken', () => {
  it('devolve o token vigente sem renovar', async () => {
    authApi.getSession.mockResolvedValue({
      data: {
        session: { access_token: 'tok-1', expires_at: segundosFuturos(900) }
      }
    })
    const servico = await carregarServico()

    await expect(servico.getSupabaseAccessToken()).resolves.toBe('tok-1')
    expect(authApi.refreshSession).not.toHaveBeenCalled()
  })

  it('renova quando falta menos de um minuto para expirar', async () => {
    authApi.getSession.mockResolvedValue({
      data: {
        session: { access_token: 'tok-quase', expires_at: segundosFuturos(30) }
      }
    })
    authApi.refreshSession.mockResolvedValue({
      data: {
        session: { access_token: 'tok-2', expires_at: segundosFuturos(3600) }
      }
    })
    const servico = await carregarServico()

    await expect(servico.getSupabaseAccessToken()).resolves.toBe('tok-2')
    expect(authApi.refreshSession).toHaveBeenCalledTimes(1)
  })

  it('renovação sem sessão nova devolve o token quase expirado (caracterização)', async () => {
    authApi.getSession.mockResolvedValue({
      data: {
        session: {
          access_token: 'tok-quase',
          expires_at: segundosFuturos(30)
        }
      }
    })
    authApi.refreshSession.mockResolvedValue({ data: { session: null } })
    const servico = await carregarServico()

    // O refresh falhou, mas o caminho atual cai no return do token antigo:
    // cabe um erro explícito aqui, não o reuso do token a ponto de expirar.
    await expect(servico.getSupabaseAccessToken()).resolves.toBe('tok-quase')
  })

  it('rejeita quando não há sessão', async () => {
    authApi.getSession.mockResolvedValue({ data: { session: null } })
    const servico = await carregarServico()

    await expect(servico.getSupabaseAccessToken()).rejects.toThrow(
      'Sign in before making an admin request.'
    )
  })
})

describe('subscribeSupabaseAuth', () => {
  it('repassa o usuário do evento e grava o espelho', async () => {
    const eventos = capturarListener()
    const onChange = vi.fn()
    const servico = await carregarServico()

    servico.subscribeSupabaseAuth(onChange)
    eventos.emitir('SIGNED_IN', { user: { id: 'u-9', email: 'ev@x.dev' } })

    expect(onChange).toHaveBeenCalledWith({
      uid: 'u-9',
      email: 'ev@x.dev'
    })
    expect(servico.getStoredAdminUser()).toEqual({
      uid: 'u-9',
      email: 'ev@x.dev'
    })
  })

  it('SIGNED_OUT repassa null e NÃO limpa o espelho antigo (caracterização)', async () => {
    window.sessionStorage.setItem(
      CHAVE_ESPELHO,
      JSON.stringify({ uid: 'u-antigo', email: 'antigo@x.dev' })
    )
    const eventos = capturarListener()
    const onChange = vi.fn()
    const servico = await carregarServico()

    servico.subscribeSupabaseAuth(onChange)
    eventos.emitir('SIGNED_OUT', null)

    expect(onChange).toHaveBeenCalledWith(null)
    // O espelho só é esquecido por clearSupabaseAuthSession (via store);
    // o evento SIGNED_OUT por si só deixa o usuário antigo no storage.
    expect(servico.getStoredAdminUser()).toEqual({
      uid: 'u-antigo',
      email: 'antigo@x.dev'
    })
  })

  it('sessão com usuário sem e-mail repassa null e não grava espelho', async () => {
    const eventos = capturarListener()
    const onChange = vi.fn()
    const servico = await carregarServico()

    servico.subscribeSupabaseAuth(onChange)
    eventos.emitir('INITIAL_SESSION', { user: { id: 'u-x', email: null } })

    expect(onChange).toHaveBeenCalledWith(null)
    expect(servico.getStoredAdminUser()).toBeNull()
  })

  it('o retorno desconecta o listener (unsubscribe)', async () => {
    const eventos = capturarListener()
    const servico = await carregarServico()

    const unsubscribe = servico.subscribeSupabaseAuth(vi.fn())
    unsubscribe()

    expect(eventos.unsubscribe).toHaveBeenCalledTimes(1)
  })
})

describe('clearSupabaseAuthSession', () => {
  it('apaga o espelho e desconecta a sessão no servidor', async () => {
    window.sessionStorage.setItem(CHAVE_ESPELHO, JSON.stringify(usuarioAdmin()))
    authApi.signOut.mockResolvedValue({ error: null })
    const servico = await carregarServico()

    await expect(servico.clearSupabaseAuthSession()).resolves.toBeUndefined()

    expect(authApi.signOut).toHaveBeenCalledTimes(1)
    expect(servico.getStoredAdminUser()).toBeNull()
    expect(window.sessionStorage.getItem(CHAVE_ESPELHO)).toBeNull()
  })

  it('engole erro do signOut para não estourar a UI', async () => {
    window.sessionStorage.setItem(CHAVE_ESPELHO, JSON.stringify(usuarioAdmin()))
    authApi.signOut.mockRejectedValue(new Error('offline'))
    const servico = await carregarServico()

    await expect(servico.clearSupabaseAuthSession()).resolves.toBeUndefined()
    expect(servico.getStoredAdminUser()).toBeNull()
  })
})

describe('getStoredAdminUser (espelho persistido)', () => {
  it('lê um espelho válido', async () => {
    window.sessionStorage.setItem(
      CHAVE_ESPELHO,
      JSON.stringify({ uid: 'u-7', email: 'sete@x.dev' })
    )
    const servico = await carregarServico()

    expect(servico.getStoredAdminUser()).toEqual({
      uid: 'u-7',
      email: 'sete@x.dev'
    })
  })

  it('ignora espelho corrompido (JSON inválido)', async () => {
    window.sessionStorage.setItem(CHAVE_ESPELHO, '{"uid":')
    const servico = await carregarServico()

    expect(servico.getStoredAdminUser()).toBeNull()
  })

  it('ignora espelho com formato errado (tipos fora do contrato)', async () => {
    window.sessionStorage.setItem(
      CHAVE_ESPELHO,
      JSON.stringify({ uid: 42, email: 'x' })
    )
    const servico = await carregarServico()

    expect(servico.getStoredAdminUser()).toBeNull()
  })
})

describe('configuração ausente', () => {
  it('rejeita com a mesma mensagem em todos os pontos de entrada', async () => {
    vi.stubEnv('PORTFOLIO_SUPABASE_URL', '')
    vi.stubEnv('PORTFOLIO_SUPABASE_ANON_KEY', '')
    const servico = await carregarServico()

    const mensagem =
      'Supabase Auth is not configured: set PORTFOLIO_SUPABASE_URL and PORTFOLIO_SUPABASE_ANON_KEY.'

    await expect(servico.getSupabaseAccessToken()).rejects.toThrow(mensagem)
    await expect(
      servico.signInWithEmailPassword('admin@test.dev', 'secreta')
    ).rejects.toThrow(mensagem)
    // Sem envs o cliente não existe: a assinatura estoura de forma síncrona
    // (a store captura esse throw para seguir sem hidratação).
    expect(() => servico.subscribeSupabaseAuth(() => undefined)).toThrow(
      mensagem
    )
    expect(createClientMock).not.toHaveBeenCalled()
  })
})
