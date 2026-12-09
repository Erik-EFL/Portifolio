import { describe, expect, it, vi } from 'vitest'
import { act, waitFor } from '@testing-library/react'
import About from './About'
import { renderWithProviders, screen, userEvent } from '@/test/utils'
import type { TLanguage } from '@/@types/portfolio.entity'
import type { ResumeAvailability } from '@/services/admin-api.service'

const mockUseLanguage = vi.fn()

vi.mock('@/store/language.store', () => ({
  useLanguage: () => mockUseLanguage()
}))

const mockGetResumeUrl = vi.fn<(language: TLanguage) => string | undefined>()
const mockGetResumeAvailability = vi.fn<() => Promise<ResumeAvailability>>()
const mockDownloadResume = vi.fn<(language: TLanguage) => Promise<void>>()

vi.mock('@/services/admin-api.service', () => ({
  RESUME_AVAILABILITY_QUERY_KEY: ['resume-availability'],
  getResumeUrl: (language: TLanguage) => mockGetResumeUrl(language),
  getResumeAvailability: () => mockGetResumeAvailability(),
  downloadResume: (language: TLanguage) => mockDownloadResume(language)
}))

const SOBRE_PT = [
  'Primeiro parágrafo sobre mim.',
  'Segundo parágrafo sobre mim.'
]
const SOBRE_EN = ['First paragraph about me.', 'Second paragraph about me.']
const RESUME_URL = 'https://api.exemplo.com/api/resumes/ptBR'

let resolverDisponibilidade: ((value: ResumeAvailability) => void) | undefined

const disponibilidadePendente = () =>
  new Promise<ResumeAvailability>(resolve => {
    resolverDisponibilidade = resolve
  })

interface IEstado {
  language?: TLanguage
  isLoading?: boolean
  sobre?: string[]
  availability?: ResumeAvailability
  availabilityError?: Error
  resumeUrl?: string | null
}

const montar = ({
  language = 'ptBR',
  isLoading = false,
  sobre = SOBRE_PT,
  availability,
  availabilityError,
  resumeUrl = RESUME_URL
}: IEstado = {}) => {
  mockUseLanguage.mockReturnValue({
    language,
    isLoading,
    data: { about: sobre },
    error: null,
    retry: vi.fn(),
    changeLanguage: vi.fn()
  })
  mockGetResumeUrl.mockReturnValue(resumeUrl === null ? undefined : resumeUrl)
  mockDownloadResume.mockResolvedValue(undefined)

  if (availabilityError) {
    mockGetResumeAvailability.mockRejectedValue(availabilityError)
  } else if (availability) {
    mockGetResumeAvailability.mockResolvedValue(availability)
  } else {
    mockGetResumeAvailability.mockReturnValue(disponibilidadePendente())
  }

  return renderWithProviders(<About />)
}

describe('About', () => {
  it('mostra o título e o skeleton no lugar do texto enquanto o conteúdo carrega', () => {
    montar({ isLoading: true })

    expect(
      screen.getByRole('heading', { level: 1, name: 'Quem sou eu' })
    ).toBeInTheDocument()
    expect(screen.getByText('Carregando sobre mim…')).toBeInTheDocument()
    expect(
      screen.queryByText('Primeiro parágrafo sobre mim.')
    ).not.toBeInTheDocument()
  })

  it('avisa que está consultando os currículos e só mostra os botões quando a consulta responde', async () => {
    montar()

    expect(
      screen.getByText('Verificando currículos disponíveis…')
    ).toBeInTheDocument()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(
      screen.getByText('Primeiro parágrafo sobre mim.')
    ).toBeInTheDocument()

    await act(async () => {
      resolverDisponibilidade?.({ ptBR: true, enUS: true })
    })

    expect(
      await screen.findByRole('button', {
        name: 'Baixar curriculo em Português'
      })
    ).toBeEnabled()
    expect(
      screen.queryByText('Verificando currículos disponíveis…')
    ).not.toBeInTheDocument()
  })

  it('mostra o título, o texto e os dois botões de currículo em pt-BR', async () => {
    montar({ availability: { ptBR: true, enUS: true } })

    expect(
      screen.getByRole('heading', { level: 1, name: 'Quem sou eu' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Primeiro parágrafo sobre mim.')
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('button', {
        name: 'Baixar curriculo em Português'
      })
    ).toBeEnabled()
    expect(
      screen.getByRole('button', { name: 'Baixar curriculo em Inglês' })
    ).toBeEnabled()
    expect(
      screen.getByRole('navigation', { name: 'Currículos para download' })
    ).toBeInTheDocument()
    expect(screen.queryByText('Carregando sobre mim…')).not.toBeInTheDocument()
  })

  it('troca título, rótulos, navegação e metas da página ao mudar para o inglês', async () => {
    const view = montar({ availability: { ptBR: true, enUS: true } })
    await screen.findByRole('button', { name: 'Baixar curriculo em Português' })

    mockUseLanguage.mockReturnValue({
      language: 'enUS',
      isLoading: false,
      data: { about: SOBRE_EN },
      error: null,
      retry: vi.fn(),
      changeLanguage: vi.fn()
    })

    view.rerender(<About />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Who am I' })
    ).toBeInTheDocument()
    expect(screen.getByText('First paragraph about me.')).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'Resume downloads' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Download Portuguese resume' })
    ).toBeEnabled()
    expect(
      screen.getByRole('button', { name: 'Download English resume' })
    ).toBeEnabled()
    expect(document.title).toBe('About me | Erik Ferreira Lima')
    expect(document.documentElement.lang).toBe('en')
  })

  it('mostra alerta com o erro da consulta e repete a busca ao tentar de novo', async () => {
    montar({ availabilityError: new Error('conexão recusada') })

    const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
    expect(alerta).toHaveTextContent(
      'Não foi possível verificar os currículos disponíveis.'
    )
    expect(alerta).toHaveTextContent('conexão recusada')
    expect(
      screen.queryByRole('button', { name: 'Baixar curriculo em Português' })
    ).not.toBeInTheDocument()

    mockGetResumeAvailability.mockResolvedValue({ ptBR: true, enUS: true })

    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar novamente' })
    )

    expect(
      await screen.findByRole('button', {
        name: 'Baixar curriculo em Português'
      })
    ).toBeEnabled()
  })

  it('mostra só o botão do currículo disponível e avisa sobre o indisponível', async () => {
    montar({ availability: { ptBR: true, enUS: false } })

    expect(
      await screen.findByRole('button', {
        name: 'Baixar curriculo em Português'
      })
    ).toBeEnabled()
    expect(
      screen.queryByRole('button', { name: 'Baixar curriculo em Inglês' })
    ).not.toBeInTheDocument()
    expect(
      screen.getByText('Currículo em inglês indisponível.')
    ).toBeInTheDocument()
  })

  it('sem a API configurada, os botões ficam desabilitados com o aviso de configuração', async () => {
    montar({ resumeUrl: null, availability: { ptBR: true, enUS: true } })

    expect(
      await screen.findByRole('button', {
        name: 'Baixar curriculo em Português'
      })
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Baixar curriculo em Inglês' })
    ).toBeDisabled()
    expect(
      screen.getByText(/configure PORTFOLIO_ADMIN_API_URL/)
    ).toBeInTheDocument()
  })

  it('baixa o currículo em português mostrando ocupado até terminar', async () => {
    montar({ availability: { ptBR: true, enUS: true } })
    const botaoPt = await screen.findByRole('button', {
      name: 'Baixar curriculo em Português'
    })

    let resolverDownload: (() => void) | undefined
    mockDownloadResume.mockReturnValue(
      new Promise<void>(resolve => {
        resolverDownload = resolve
      })
    )

    await userEvent.click(botaoPt)

    expect(screen.getByText('Downloading…')).toBeInTheDocument()
    expect(botaoPt).toHaveAttribute('aria-busy', 'true')
    expect(
      screen.getByRole('button', { name: 'Baixar curriculo em Inglês' })
    ).toBeDisabled()

    await act(async () => {
      resolverDownload?.()
    })

    expect(
      screen.getByRole('button', { name: 'Baixar curriculo em Português' })
    ).toHaveTextContent('Baixar curriculo em Português')
    expect(screen.queryByText('Downloading…')).not.toBeInTheDocument()
    expect(mockDownloadResume).toHaveBeenCalledTimes(1)
    expect(mockDownloadResume).toHaveBeenCalledWith('ptBR')
  })

  it('mostra alerta quando o download do currículo falha', async () => {
    montar({ availability: { ptBR: true, enUS: true } })
    const botaoPt = await screen.findByRole('button', {
      name: 'Baixar curriculo em Português'
    })
    mockDownloadResume.mockRejectedValue(
      new Error('Falha ao baixar o currículo')
    )

    await userEvent.click(botaoPt)

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Falha ao baixar o currículo'
      )
    )
    expect(screen.queryByText('Downloading…')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Baixar curriculo em Português' })
    ).toBeEnabled()
  })

  it('baixa o currículo em inglês pelo botão do idioma ativo', async () => {
    montar({
      language: 'enUS',
      sobre: SOBRE_EN,
      availability: { ptBR: true, enUS: true }
    })
    const botaoEn = await screen.findByRole('button', {
      name: 'Download English resume'
    })

    await userEvent.click(botaoEn)

    await waitFor(() => expect(botaoEn).toBeEnabled())
    expect(mockDownloadResume).toHaveBeenCalledTimes(1)
    expect(mockDownloadResume).toHaveBeenCalledWith('enUS')
  })
})
