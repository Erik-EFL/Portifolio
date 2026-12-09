import { describe, expect, it, vi, beforeEach } from 'vitest'
import { waitFor } from '@testing-library/react'
import { screen, renderWithProviders } from '@/test/utils'
import userEvent from '@testing-library/user-event'
import type { AdminAuthUser } from '@/services/supabase-auth.service'
import { SignInForm } from './Admin.sign-in'

// O painel é isolado: o serviço de auth é mockado (o cliente supabase-js real
// nunca é construído) e a store entrega só o setUser que o consumo usa.
const mockSignIn = vi.fn()

vi.mock('@/services/supabase-auth.service', () => ({
  signInWithEmailPassword: (email: string, password: string) =>
    mockSignIn(email, password)
}))

const mockSetUser = vi.fn()

vi.mock('@/store/admin-auth.store', () => ({
  useAdminAuthStore: (
    selector: (state: { setUser: (user: AdminAuthUser) => void }) => unknown
  ) => selector({ setUser: mockSetUser })
}))

const usuarioAdmin: AdminAuthUser = { uid: 'u-1', email: 'admin@test.dev' }

const preencherCredenciais = async () => {
  await userEvent.type(screen.getByLabelText('Email'), 'admin@test.dev')
  await userEvent.type(screen.getByLabelText('Senha'), 'senha-forte')
}

describe('Admin / SignInForm', () => {
  beforeEach(() => {
    mockSignIn.mockReset()
    mockSetUser.mockReset()
    mockSignIn.mockResolvedValue(usuarioAdmin)
  })

  it('renderiza o formulário de login com os campos e orientações', () => {
    renderWithProviders(<SignInForm />)

    expect(
      screen.getByRole('heading', { name: 'Acesso administrativo' }).className
    ).toContain('authTitle')
    expect(
      screen.getByText(
        'Entre com uma conta habilitada no Supabase Authentication.'
      )
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute(
      'placeholder',
      'voce@exemplo.com'
    )
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('entrar com credenciais válidas grava o usuário e limpa a senha', async () => {
    renderWithProviders(<SignInForm />)
    await preencherCredenciais()

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => expect(mockSetUser).toHaveBeenCalledTimes(1))

    expect(mockSignIn).toHaveBeenCalledWith('admin@test.dev', 'senha-forte')
    expect(mockSetUser).toHaveBeenCalledWith(usuarioAdmin)
    // a senha é descartada depois do sucesso; o email fica para a próxima
    expect(screen.getByLabelText('Senha')).toHaveValue('')
    expect(screen.getByLabelText('Email')).toHaveValue('admin@test.dev')
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('erro do servidor de autenticação aparece e não grava usuário', async () => {
    mockSignIn.mockRejectedValue(new Error('Email or password is incorrect.'))
    renderWithProviders(<SignInForm />)
    await preencherCredenciais()

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email or password is incorrect.'
    )
    expect(mockSetUser).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('durante a submissão o botão fica desabilitado e com rótulo de progresso', async () => {
    let resolver!: (user: AdminAuthUser) => void

    mockSignIn.mockImplementation(
      () =>
        new Promise<AdminAuthUser>(resolve => {
          resolver = resolve
        })
    )
    renderWithProviders(<SignInForm />)
    await preencherCredenciais()

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Entrando…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled()

    resolver(usuarioAdmin)

    await waitFor(() => expect(mockSetUser).toHaveBeenCalledWith(usuarioAdmin))
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('erro anterior sai da tela quando uma nova submissão começa', async () => {
    mockSignIn
      .mockRejectedValueOnce(
        new Error('Too many attempts. Try again in a few minutes.')
      )
      .mockResolvedValueOnce(usuarioAdmin)
    renderWithProviders(<SignInForm />)
    await preencherCredenciais()

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    await screen.findByText('Too many attempts. Try again in a few minutes.')

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    // o aviso antigo é descartado no início da nova submissão
    expect(
      screen.queryByText('Too many attempts. Try again in a few minutes.')
    ).not.toBeInTheDocument()
    expect(mockSignIn).toHaveBeenCalledTimes(2)
    expect(mockSetUser).toHaveBeenCalledWith(usuarioAdmin)
  })
})
