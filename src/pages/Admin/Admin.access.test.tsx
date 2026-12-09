import { describe, expect, it, vi } from 'vitest'
import { screen, renderWithProviders } from '@/test/utils'
import userEvent from '@testing-library/user-event'
import type { AdminAuthUser } from '@/services/supabase-auth.service'
import { AdminApiError } from '@/services/admin-api.service'
import { AccessState, AdminAccessGate } from './Admin.access'

// O gate conversa com duas portas: a API de sessão (mockada, com o
// AdminApiError REAL do mock — o instanceof do componente precisa dele) e a
// store de auth só para o signOut. O console filho é stub.
const mocks = vi.hoisted(() => ({
  getAdminSession: vi.fn(),
  signOut: vi.fn()
}))

vi.mock('@/services/admin-api.service', () => {
  class AdminApiError extends Error {
    readonly status: number

    constructor(status: number, message: string) {
      super(message)
      this.name = 'AdminApiError'
      this.status = status
    }
  }

  return {
    AdminApiError,
    getAdminSession: (...args: unknown[]) => mocks.getAdminSession(...args)
  }
})

vi.mock('@/store/admin-auth.store', () => ({
  useAdminAuthStore: (selector: (state: { signOut: () => void }) => unknown) =>
    selector({ signOut: mocks.signOut })
}))

vi.mock('./Admin.console', () => ({
  AdminConsole: () => <div data-testid='console-stub'>AdminConsole</div>
}))

const usuario: AdminAuthUser = { uid: 'u-1', email: 'admin@test.dev' }

const montarGate = () => renderWithProviders(<AdminAccessGate user={usuario} />)

const sessaoOk = { email: usuario.email, role: 'admin' }

describe('Admin / AccessState', () => {
  it('card de estado tem papel de status e título/mensagem acessíveis', () => {
    renderWithProviders(
      <AccessState title='Verificando acesso' message='Um momento.'>
        <button type='button'>Ação</button>
      </AccessState>
    )

    const card = screen.getByRole('status')

    expect(
      screen.getByRole('heading', { name: 'Verificando acesso' })
    ).toBeInTheDocument()
    expect(card).toHaveTextContent('Um momento.')
    expect(screen.getByRole('button', { name: 'Ação' })).toBeInTheDocument()
  })
})

describe('Admin / AdminAccessGate', () => {
  it('enquanto a sessão é verificada o editor fica oculto e o logout disponível', async () => {
    mocks.getAdminSession.mockImplementation(() => new Promise(() => undefined))
    montarGate()

    expect(await screen.findByText('Verificando acesso')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sair' })).toBeEnabled()
    expect(screen.queryByTestId('console-stub')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(mocks.signOut).toHaveBeenCalledTimes(1)
  })

  it('negativa (403) do servidor vira acesso negado sem nova tentativa', async () => {
    mocks.getAdminSession.mockRejectedValue(
      new AdminApiError(403, 'Conta fora da allowlist')
    )
    montarGate()

    expect(await screen.findByText('Acesso negado')).toBeInTheDocument()
    expect(screen.getByText(/HTTP 403/)).toHaveTextContent(
      'O servidor negou o acesso administrativo (HTTP 403). O editor está oculto.'
    )
    expect(
      screen.queryByRole('button', { name: 'Tentar de novo' })
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sair' })).toBeEnabled()
  })

  it('falha técnica (500) vira estado indisponível com recuperação', async () => {
    mocks.getAdminSession.mockRejectedValue(
      new AdminApiError(500, 'Falha no servidor')
    )
    montarGate()

    expect(await screen.findByText('Acesso indisponível')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Falha no servidor')

    // tenta de novo: a sessão passa e o console aparece
    mocks.getAdminSession.mockResolvedValueOnce(sessaoOk)
    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar de novo' })
    )

    expect(await screen.findByTestId('console-stub')).toBeInTheDocument()
    expect(screen.queryByText('Acesso indisponível')).not.toBeInTheDocument()
  })

  it('erro fora do formato da API mantém o painel de pé com a mensagem genérica', async () => {
    mocks.getAdminSession.mockRejectedValue(new Error('Explodiu a rede'))

    montarGate()

    expect(await screen.findByText('Acesso indisponível')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Explodiu a rede')
    expect(
      screen.getByRole('button', { name: 'Tentar de novo' })
    ).toBeInTheDocument()
  })

  it('autoriza quando o servidor confirma a mesma conta (comparação sem caixa/espaços)', async () => {
    mocks.getAdminSession.mockResolvedValue({
      email: '  Admin@Test.DEV  ',
      role: 'admin'
    })

    montarGate()

    expect(await screen.findByTestId('console-stub')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('nega quando o papel não é administrador', async () => {
    mocks.getAdminSession.mockResolvedValue({
      email: 'admin@test.dev',
      role: 'editor'
    })

    montarGate()

    expect(await screen.findByText('Acesso negado')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Sessão do servidor: admin@test.dev (editor).'
    )
    expect(screen.queryByTestId('console-stub')).not.toBeInTheDocument()
  })

  it('nega quando o servidor devolve uma conta diferente', async () => {
    mocks.getAdminSession.mockResolvedValue({
      email: 'outra@pessoa.dev',
      role: 'admin'
    })

    montarGate()

    expect(await screen.findByText('Acesso negado')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Sessão do servidor: outra@pessoa.dev (admin).'
    )
    expect(screen.queryByTestId('console-stub')).not.toBeInTheDocument()
  })

  it('nega com resposta inválida do servidor', async () => {
    mocks.getAdminSession.mockResolvedValue(null as never)

    montarGate()

    expect(await screen.findByText('Acesso negado')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Resposta de sessão inválida do servidor.'
    )
    expect(
      screen.queryByRole('button', { name: 'Tentar de novo' })
    ).not.toBeInTheDocument()
  })
})
