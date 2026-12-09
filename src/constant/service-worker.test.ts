import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { registerServiceWorker } from './service-worker'

// public/service-worker.js não é testado aqui: é script clássico SEM exports,
// executável só num ServiceWorkerGlobalScope real (self.addEventListener,
// caches, clients, registration) — avaliá-lo em vitest exigiria simular todo o
// escopo do worker e um servidor, fora do escopo da cola de registro. Aqui
// testamos o único export: registerServiceWorker, stubando exatamente as
// superfícies que o código de produção toca (navigator.serviceWorker,
// document.readyState, window 'load').

const SW_URL = '/service-worker.js'

type MutableNavigator = Navigator & { serviceWorker?: ServiceWorkerContainer }
type MutableDocument = Document & { readyState?: DocumentReadyState }

// lib.dom tipa navigator.serviceWorker e document.readyState como
// obrigatórios: para o cleanup com delete, o alias precisa ser só-optional.
type OwnRemovable = { serviceWorker?: unknown; readyState?: unknown }

const originalNodeEnv = process.env.NODE_ENV

const registerMock = vi.fn<() => Promise<ServiceWorkerRegistration>>()
const serviceWorkerContainer = {
  register: registerMock
} as unknown as ServiceWorkerContainer

const installServiceWorker = () => {
  // jsdom não implementa Service Workers: criamos a própria propriedade e a
  // removemos no afterEach para restaurar o estado padrão sem serviceWorker.
  Object.defineProperty(navigator as MutableNavigator, 'serviceWorker', {
    configurable: true,
    value: serviceWorkerContainer
  })
}

const forceReadyState = (state: DocumentReadyState) => {
  Object.defineProperty(document as MutableDocument, 'readyState', {
    configurable: true,
    value: state
  })
}

// Vitest 5 não tem spy.mockCallThrough: espiamos com repasse manual ao
// addEventListener original e registramos as chamadas 'load' para as asserções.
const listenForLoad = () => {
  // O addEventListener é sobrecarregado no lib.dom: guardamos o original
  // varíades e sem tipo só para repassar a chamada real ao window.
  const addEventListenerOriginal = window.addEventListener.bind(
    window
  ) as unknown as (...args: unknown[]) => void
  const loadCalls: Array<{
    type: string
    listener: unknown
    options?: boolean | AddEventListenerOptions
  }> = []
  const spy = vi.spyOn(window, 'addEventListener').mockImplementation(((
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions
  ) => {
    if (type === 'load') {
      loadCalls.push({ type, listener, options })
    }
    addEventListenerOriginal(type, listener, options)
  }) as typeof window.addEventListener)
  return { spy, loadCalls: () => loadCalls }
}

const flushMicrotasks = async () => {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

describe('registerServiceWorker', () => {
  beforeEach(() => {
    registerMock.mockReset()
    // O código encadeia .then/.catch no retorno de register(): sem um retorno
    // de promessa o mock quebraria o caminho feliz.
    registerMock.mockResolvedValue({
      scope: 'http://localhost/'
    } as unknown as ServiceWorkerRegistration)
  })

  afterEach(() => {
    delete (navigator as unknown as OwnRemovable).serviceWorker
    delete (document as unknown as OwnRemovable).readyState
    process.env.NODE_ENV = originalNodeEnv
  })

  it('não registra nem agenda listener fora de produção (gate de dev)', () => {
    process.env.NODE_ENV = 'development'
    installServiceWorker()
    forceReadyState('complete')
    const { spy } = listenForLoad()

    expect(registerServiceWorker()).toBeUndefined()

    expect(registerMock).not.toHaveBeenCalled()
    expect(spy).not.toHaveBeenCalled()
  })

  it('não faz nada em navegador sem serviceWorker no navigator', () => {
    // Estado padrão do jsdom: 'serviceWorker' in navigator === false.
    process.env.NODE_ENV = 'production'
    forceReadyState('complete')
    const { spy } = listenForLoad()

    expect(registerServiceWorker()).toBeUndefined()

    expect(spy).not.toHaveBeenCalled()
  })

  it('registra na hora quando o documento já está completo', () => {
    process.env.NODE_ENV = 'production'
    installServiceWorker()
    forceReadyState('complete')
    const { spy, loadCalls } = listenForLoad()

    expect(registerServiceWorker()).toBeUndefined()

    expect(registerMock).toHaveBeenCalledTimes(1)
    expect(registerMock).toHaveBeenCalledWith(SW_URL)
    expect(loadCalls()).toEqual([])
    expect(spy).not.toHaveBeenCalled()
  })

  it('espera o evento load quando o documento ainda carrega', () => {
    process.env.NODE_ENV = 'production'
    installServiceWorker()
    forceReadyState('loading')
    const { loadCalls } = listenForLoad()

    registerServiceWorker()

    expect(registerMock).not.toHaveBeenCalled()
    expect(loadCalls()).toHaveLength(1)
    const captured = loadCalls()[0]
    expect(captured?.type).toBe('load')
    expect(captured?.listener).toEqual(expect.any(Function))
    expect(captured?.options).toEqual({ once: true })

    window.dispatchEvent(new Event('load'))
    expect(registerMock).toHaveBeenCalledTimes(1)
    expect(registerMock).toHaveBeenCalledWith(SW_URL)

    // { once: true }: o registro acontece uma única vez por página.
    window.dispatchEvent(new Event('load'))
    expect(registerMock).toHaveBeenCalledTimes(1)
  })

  it('também espera o load no readyState interactive (antes do load, depois do DOM pronto)', () => {
    process.env.NODE_ENV = 'production'
    installServiceWorker()
    forceReadyState('interactive')
    const { loadCalls } = listenForLoad()

    registerServiceWorker()

    expect(registerMock).not.toHaveBeenCalled()
    expect(loadCalls()).toHaveLength(1)
    const captured = loadCalls()[0]
    expect(captured?.type).toBe('load')
    expect(captured?.options).toEqual({ once: true })

    // Nunca disparado aqui: remove o listener para não vazar para o próximo teste.
    window.removeEventListener(
      captured?.type as string,
      captured?.listener as EventListener,
      captured?.options as boolean | AddEventListenerOptions
    )
  })

  it('loga o escopo quando o registro resolve', async () => {
    process.env.NODE_ENV = 'production'
    installServiceWorker()
    forceReadyState('complete')
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})

    registerServiceWorker()
    await flushMicrotasks()

    expect(log).toHaveBeenCalledWith('SW registered: ', 'http://localhost/')
  })

  it('loga a falha de registro em vez de deixá-la escapar', async () => {
    process.env.NODE_ENV = 'production'
    installServiceWorker()
    forceReadyState('complete')
    const erro = new Error('falha ao registrar')
    registerMock.mockReturnValueOnce(Promise.reject(erro))
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})

    registerServiceWorker()
    await flushMicrotasks()

    expect(log).toHaveBeenCalledWith('SW registration failed: ', erro)
  })
})
