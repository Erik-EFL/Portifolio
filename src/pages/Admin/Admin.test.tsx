import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { renderWithProviders, screen } from '@/test/utils'
import { SITE_URL } from '@/seo'
import type { AdminAuthUser } from '@/services/supabase-auth.service'
import AdminPage from './Admin'

/*
 * A página só decide a rota (sign in x gate) e as metas da rota /admin:
 * store de idioma e store de auth são mockadas (sem QueryClient real do
 * useLanguage e sem cliente supabase) e os filhos entram como stubs.
 */
const mocks = vi.hoisted(() => ({
  language: 'ptBR' as string,
  user: null as AdminAuthUser | null
}))

vi.mock('@/store/language.store', () => ({
  useLanguage: () => ({ language: mocks.language })
}))

vi.mock('@/store/admin-auth.store', () => ({
  useAdminAuthStore: (
    selector: (state: { user: AdminAuthUser | null }) => unknown
  ) => selector({ user: mocks.user })
}))

vi.mock('./Admin.sign-in', () => ({
  SignInForm: () => <div data-testid='sign-in-stub'>SignInForm</div>
}))

vi.mock('./Admin.access', () => ({
  AdminAccessGate: ({ user }: { user: AdminAuthUser }) => (
    <div data-testid='access-stub'>AccessGate: {user.email}</div>
  )
}))

describe('AdminPage', () => {
  beforeEach(() => {
    document.title = ''
    document.head.replaceChildren()
    document.documentElement.lang = ''
    mocks.language = 'ptBR'
    mocks.user = null
  })

  afterEach(() => {
    cleanup()
  })

  it('sem usuário mostra o formulário de sign in e marca a página como noindex', () => {
    renderWithProviders(<AdminPage />)

    expect(screen.getByTestId('sign-in-stub')).toBeInTheDocument()
    expect(screen.queryByTestId('access-stub')).not.toBeInTheDocument()

    // metas da rota /admin no idioma ativo
    expect(document.title).toBe('Painel | Erik Ferreira Lima')
    expect(
      document.head
        .querySelector('meta[name="robots"]')
        ?.getAttribute('content')
    ).toBe('noindex, nofollow')
    expect(
      document.head
        .querySelector('meta[name="description"]')
        ?.getAttribute('content')
    ).toBe('Área administrativa do portfólio.')
    expect(
      document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
    ).toBe(`${SITE_URL}/admin`)
  })

  it('com usuário autenticado mostra o gate de acesso com o usuário', () => {
    mocks.user = { uid: 'u-1', email: 'admin@test.dev' }

    renderWithProviders(<AdminPage />)

    expect(screen.getByTestId('access-stub')).toBeInTheDocument()
    expect(screen.queryByTestId('sign-in-stub')).not.toBeInTheDocument()
    expect(
      document.head
        .querySelector('meta[name="robots"]')
        ?.getAttribute('content')
    ).toBe('noindex, nofollow')
  })

  it('troca o idioma das metas quando o idioma ativo muda', () => {
    const { rerender } = renderWithProviders(<AdminPage />)

    mocks.language = 'enUS'
    rerender(<AdminPage />)

    expect(document.title).toBe('Dashboard | Erik Ferreira Lima')
    expect(
      document.head
        .querySelector('meta[name="description"]')
        ?.getAttribute('content')
    ).toBe('Portfolio admin area.')
    expect(document.documentElement.lang).toBe('en')
  })
})
