import { describe, expect, it, vi, beforeEach } from 'vitest'
import { screen, renderWithProviders } from '@/test/utils'
import userEvent from '@testing-library/user-event'
import type { IData } from '@/@types/portfolio.entity'
import type { AdminAuthUser } from '@/services/supabase-auth.service'
import type { DataRow } from '@/services/portfolio-data.service'
import { AdminConsole } from './Admin.console'

/*
 * O console é isolado da rede: o serviço da API admin é mockado inteiro e a
 * store de auth entrega usuário/signOut. Os filhos (SectionEditor, uploader
 * de currículo, painel de analytics) são os componentes reais, já cobertos
 * por testes próprios — aqui o comportamento visível é o do console.
 */
const mocks = vi.hoisted(() => ({
  getRows: vi.fn(),
  getResumeAvailability: vi.fn(),
  getAnalytics: vi.fn(),
  createRows: vi.fn(),
  updateRow: vi.fn(),
  deleteRows: vi.fn(),
  uploadResume: vi.fn(),
  getResumeUrl: vi.fn(),
  signOut: vi.fn()
}))

const authState = vi.hoisted(() => ({
  user: null as AdminAuthUser | null
}))

vi.mock('@/services/admin-api.service', () => ({
  AdminApiError: class AdminApiError extends Error {
    readonly status: number
    constructor(status: number, message: string) {
      super(message)
      this.name = 'AdminApiError'
      this.status = status
    }
  },
  PORTFOLIO_ROWS_QUERY_KEY: ['portfolio-content-rows'],
  RESUME_AVAILABILITY_QUERY_KEY: ['resume-availability'],
  ANALYTICS_QUERY_KEY: ['analytics-summary'],
  getRows: (...args: unknown[]) => mocks.getRows(...args),
  getResumeAvailability: () => mocks.getResumeAvailability(),
  getAnalytics: (...args: unknown[]) => mocks.getAnalytics(...args),
  createRows: (...args: unknown[]) => mocks.createRows(...args),
  updateRow: (...args: unknown[]) => mocks.updateRow(...args),
  deleteRows: (...args: unknown[]) => mocks.deleteRows(...args),
  uploadResume: (...args: unknown[]) => mocks.uploadResume(...args),
  getResumeUrl: (...args: unknown[]) => mocks.getResumeUrl(...args)
}))

vi.mock('@/store/admin-auth.store', () => ({
  useAdminAuthStore: (
    selector: (state: {
      user: AdminAuthUser | null
      signOut: () => void
    }) => unknown
  ) => selector({ user: authState.user, signOut: mocks.signOut })
}))

const linha = <K extends keyof IData>(
  key: K,
  value: IData[K],
  _id?: string
): DataRow =>
  ({
    ...(_id ? { _id } : {}),
    key,
    value: JSON.parse(JSON.stringify(value))
  } as DataRow)

const navigationSalvo = [
  { language: 'ptBR', items: [{ name: 'Inicio', link: '/' }] },
  { language: 'enUS', items: [{ name: 'Home', link: '/' }] }
] satisfies IData['navigation']

const aboutSemId = [
  { language: 'ptBR', items: [{ description: ['Texto salvo'] }] },
  { language: 'enUS', items: [{ description: ['Saved text'] }] }
] satisfies IData['about']

const linhasPadrao: DataRow[] = [
  linha('navigation', navigationSalvo, 'r-navigation')
]

const resumoVazio = {
  generatedAt: '2026-12-09T12:00:00.000Z',
  timeZone: 'America/Sao_Paulo',
  days: Array.from({ length: 30 }, (_item, index) => ({
    date: `2026-11-${String(index + 1).padStart(2, '0')}`,
    views: 0,
    visitors: 0,
    paths: { home: 0, about: 0, skills: 0, projects: 0 },
    languages: { ptBR: 0, enUS: 0 }
  })),
  totals: {
    views: 0,
    visitors: 0,
    days: 30,
    paths: { home: 0, about: 0, skills: 0, projects: 0 },
    languages: { ptBR: 0, enUS: 0 }
  }
}

const montarConsole = () => renderWithProviders(<AdminConsole />)

describe('Admin / AdminConsole (carregando e com falha)', () => {
  beforeEach(() => {
    authState.user = { uid: 'u-1', email: 'admin@portifolio.dev' }
    mocks.getResumeAvailability.mockResolvedValue({ ptBR: true, enUS: false })
    mocks.getResumeUrl.mockImplementation(
      (language: string) => `https://api.test/api/resumes/${language}`
    )
    mocks.getAnalytics.mockResolvedValue(resumoVazio)
  })

  it('enquanto as linhas carregam, as escritas ficam bloqueadas', async () => {
    mocks.getRows.mockImplementation(() => new Promise(() => undefined))
    mocks.getResumeAvailability.mockImplementation(
      () => new Promise(() => undefined)
    )

    montarConsole()

    expect(
      await screen.findByText(/Carregando conteúdo do servidor/)
    ).toBeInTheDocument()

    const salvar = screen.getByRole('button', {
      name: /Salvar Seção no Servidor/
    })

    expect(salvar).toBeDisabled()
    expect(salvar).toHaveAttribute(
      'title',
      'Indisponível enquanto a lista de linhas do servidor não carregar.'
    )
    expect(screen.getByText('Verificando storage')).toBeInTheDocument()
    // o editor interno também fica indisponível sem canMutate
    expect(
      screen.getByRole('button', { name: 'Adicionar Seção' })
    ).toBeDisabled()
  })

  it('erro da API esconde escritas e o botão Tentar de novo recupera', async () => {
    mocks.getRows
      .mockRejectedValueOnce(new Error('Falha na API'))
      .mockRejectedValueOnce(new Error('Falha na API'))
      .mockResolvedValue([])

    montarConsole()

    // retry: 1 → o erro só aparece depois da segunda tentativa
    const alerta = await screen.findByRole('alert', undefined, {
      timeout: 4000
    })

    expect(alerta).toHaveTextContent('Falha na API')
    expect(screen.getByText('API indisponível')).toBeInTheDocument()

    const salvar = screen.getByRole('button', {
      name: /Salvar Seção no Servidor/
    })

    expect(salvar).toBeDisabled()

    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar de novo' })
    )

    expect(
      await screen.findByText('Servidor online', undefined, { timeout: 4000 })
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(salvar).toBeEnabled()
  }, 15000)
})

describe('Admin / AdminConsole (online)', () => {
  beforeEach(() => {
    authState.user = { uid: 'u-1', email: 'admin@portifolio.dev' }
    mocks.getResumeAvailability.mockResolvedValue({ ptBR: true, enUS: false })
    mocks.getResumeUrl.mockImplementation(
      (language: string) => `https://api.test/api/resumes/${language}`
    )
    mocks.getAnalytics.mockResolvedValue(resumoVazio)
    mocks.getRows.mockResolvedValue(linhasPadrao)
    mocks.updateRow.mockResolvedValue(undefined)
    mocks.deleteRows.mockResolvedValue(undefined)
  })

  it('lista a marca, o estado servidor/fallback de cada seção e o usuário', async () => {
    montarConsole()

    expect(await screen.findByText('Servidor online')).toBeInTheDocument()

    // a linha salva fica com 'ativo'; as demais seguem no fallback estático
    // (o nombre acessível junta label+badge sem espaço no accname do jsdom)
    expect(
      screen.getByRole('button', { name: /navigation\s*ativo/ })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /footer\s*fallback/ })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /home\s*fallback/ })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /skillsDetails\s*fallback/ })
    ).toBeInTheDocument()

    const topo = screen.getByRole('heading', { level: 2, name: /navigation/ })

    expect(topo).toHaveTextContent('linha no servidor')

    expect(screen.getByText('DevPortfolio CMS')).toBeInTheDocument()
    expect(screen.getByText('admin@portifolio.dev')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Abrir o site' })).toHaveAttribute(
      'href',
      '/'
    )

    // NavGroup: a seção ativa fica pressionada, as demais não
    expect(
      screen.getByRole('button', { name: /navigation\s*ativo/ })
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: /home\s*fallback/ })
    ).toHaveAttribute('aria-pressed', 'false')

    // sair desconecta pela store
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(mocks.signOut).toHaveBeenCalledTimes(1)
  })

  it('trocar de seção e abrir a visão de acessos', async () => {
    montarConsole()

    await screen.findByText('Servidor online')
    await userEvent.click(
      screen.getByRole('button', { name: /home\s*fallback/ })
    )

    expect(
      screen.getByRole('heading', { level: 2, name: /fallback ativo/ })
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Acessos/ }))

    expect(await screen.findByText('Acessos ao site')).toBeInTheDocument()
    expect(mocks.getAnalytics).toHaveBeenCalledWith(30)
    expect(
      screen.getByRole('heading', { level: 2, name: 'acessos' })
    ).toBeInTheDocument()
    // a botão de salvar pertence só à visão de seções
    expect(
      screen.queryByRole('button', { name: /Salvar Seção no Servidor/ })
    ).not.toBeInTheDocument()
  })

  it('salvar seção sem linha cria no servidor e semeia o cache', async () => {
    mocks.createRows.mockImplementation(
      async (rows: Array<{ key: string; value: unknown }>) =>
        rows.map((row, index) => ({
          ...row,
          _id: `novo-${index}`
        }))
    )

    montarConsole()

    await screen.findByText('Servidor online')
    await userEvent.click(
      screen.getByRole('button', { name: /about\s*fallback/ })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Adicionar Seção' })
    )

    expect(
      await screen.findByText('Seção salva. O servidor autorizou a escrita.')
    ).toBeInTheDocument()
    expect(mocks.createRows).toHaveBeenCalledTimes(1)

    const [linhasCriadas] = mocks.createRows.mock.calls.at(-1) as unknown as [
      Array<{ key: string; value: IData['about'] }>
    ]

    expect(linhasCriadas[0].key).toBe('about')
    expect(linhasCriadas[0].value).toEqual(
      expect.arrayContaining([expect.objectContaining({ language: 'ptBR' })])
    )

    // o cache semeado atualiza a UI sem nova leitura
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /linha no servidor/
      })
    ).toHaveTextContent('about')
    expect(
      screen.getByRole('button', { name: /about\s*ativo/ })
    ).toBeInTheDocument()
  })

  it('salvar seção com linha atualiza a existente (update, não create)', async () => {
    montarConsole()

    await screen.findByText('Servidor online')
    await userEvent.click(
      screen.getByRole('button', { name: 'Atualizar Seção' })
    )

    expect(
      await screen.findByText('Seção salva. O servidor autorizou a escrita.')
    ).toBeInTheDocument()
    expect(mocks.updateRow).toHaveBeenCalledTimes(1)
    expect(mocks.updateRow.mock.calls.at(-1)?.[0]).toMatchObject({
      _id: 'r-navigation',
      key: 'navigation'
    })
    expect(mocks.createRows).not.toHaveBeenCalled()
  })

  it('excluir pede confirmação e remove a linha do servidor', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true)

    montarConsole()

    await screen.findByText('Servidor online')
    await userEvent.click(
      screen.getByRole('button', { name: 'Excluir Seção do Servidor' })
    )

    expect(confirmar.mock.calls[0][0]).toContain('navigation')
    expect(mocks.deleteRows).toHaveBeenCalledWith(['r-navigation'])
    expect(
      await screen.findByText(
        'Seção removida do servidor. O fallback estático voltou a valer.'
      )
    ).toBeInTheDocument()

    // sem linha, a seção volta para o fallback estático
    const topo = await screen.findByRole('heading', {
      level: 2,
      name: /navigation/
    })

    expect(topo).toHaveTextContent('fallback ativo (sem linha)')
    expect(
      screen.getByRole('button', { name: /navigation\s*fallback/ })
    ).toBeInTheDocument()
  })

  it('cancelar a confirmação não envia exclusão', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false)

    montarConsole()

    await screen.findByText('Servidor online')
    await userEvent.click(
      screen.getByRole('button', { name: 'Excluir Seção do Servidor' })
    )

    expect(confirmar).toHaveBeenCalledTimes(1)
    expect(mocks.deleteRows).not.toHaveBeenCalled()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('linha sem ID bloqueia a exclusão com aviso', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true)

    mocks.getRows.mockResolvedValue([linha('about', aboutSemId)])

    montarConsole()

    await screen.findByText('Servidor online')
    // a linha sem ID ainda conta como salva na lista
    await userEvent.click(screen.getByRole('button', { name: /about\s*ativo/ }))

    const topo = await screen.findByRole('heading', { level: 2, name: /about/ })

    expect(topo).toHaveTextContent('linha no servidor')

    await userEvent.click(
      screen.getByRole('button', { name: 'Excluir Seção do Servidor' })
    )

    expect(
      await screen.findByText(
        'Não é possível excluir: a linha do servidor está sem ID.'
      )
    ).toBeInTheDocument()
    expect(confirmar).not.toHaveBeenCalled()
    expect(mocks.deleteRows).not.toHaveBeenCalled()
  })
})
