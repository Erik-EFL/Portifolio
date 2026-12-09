import { describe, expect, it, vi } from 'vitest'
import { fireEvent } from '@testing-library/react'
import { screen, renderWithProviders } from '@/test/utils'
import userEvent from '@testing-library/user-event'
import { ResumeUploader } from './Admin.resume'

// A porta do uploader é o serviço da API admin; o token real nunca entra
// aqui. O restante (ícones, estilos) é do próprio painel.
const mocks = vi.hoisted(() => ({
  uploadResume: vi.fn(),
  getResumeUrl: vi.fn()
}))

vi.mock('@/services/admin-api.service', () => ({
  RESUME_AVAILABILITY_QUERY_KEY: ['resume-availability'],
  uploadResume: (language: unknown, file: unknown) =>
    mocks.uploadResume(language, file),
  getResumeUrl: (language: unknown) => mocks.getResumeUrl(language)
}))

const montar = (available: boolean | undefined) =>
  renderWithProviders(
    <ResumeUploader
      language='ptBR'
      label='Português (ptBR)'
      available={available}
    />
  )

const escolherArquivo = async (nome: string, tipo: string): Promise<File> => {
  const arquivo = new File(['pdf-aqui'], nome, { type: tipo })
  await userEvent.upload(screen.getByLabelText(/Escolher arquivo/), arquivo)

  return arquivo
}

describe('Admin / ResumeUploader', () => {
  it('estado de checagem: sem PDF publicado nem botão de visualizar', () => {
    montar(undefined)

    expect(screen.getByText('verificando')).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Visualizar PDF' })
    ).not.toBeInTheDocument()
    expect(screen.getByText('PT')).toBeInTheDocument()
    expect(screen.getByText('Português (ptBR) PDF')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload ptBR' })).toBeDisabled()
  })

  it('sem PDF publicado a dica mostra o aviso de não enviado', () => {
    montar(false)

    expect(screen.getByText('não enviado')).toBeInTheDocument()
    expect(
      screen.getByText('Nenhum PDF publicado para este idioma.')
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Visualizar PDF' })
    ).not.toBeInTheDocument()
  })

  it('com PDF disponível o estado muda e o link de visualização aponta para a API', () => {
    mocks.getResumeUrl.mockReturnValue('https://api.test/api/resumes/ptBR')
    montar(true)

    expect(screen.getByText('enviado')).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Visualizar PDF' })

    expect(link).toHaveAttribute('href', 'https://api.test/api/resumes/ptBR')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('arquivo não-PDF é recusado sem chamar a API', async () => {
    mocks.getResumeUrl.mockReturnValue(undefined)
    montar(false)

    // file picker com accept PDF não entrega .txt no user-event: injetar via
    // evento de change (FileList mínimo, como o componente consome item(0))
    const entrada = screen.getByLabelText(/Escolher arquivo/)
    const arquivoTxt = new File(['texto'], 'notas.txt', { type: 'text/plain' })

    fireEvent.change(entrada, {
      target: {
        files: {
          0: arquivoTxt,
          length: 1,
          item: (index: number) => (index === 0 ? arquivoTxt : null)
        } as unknown as FileList
      }
    })
    expect(screen.getByText('notas.txt')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Upload ptBR' }))

    expect(
      await screen.findByText('Somente arquivos PDF podem ser enviados.')
    ).toBeInTheDocument()
    expect(mocks.uploadResume).not.toHaveBeenCalled()
  })

  it('PDF valido é enviado, avisa sucesso e limpa o arquivo escolhido', async () => {
    mocks.getResumeUrl.mockReturnValue('https://api.test/api/resumes/ptBR')
    let resolver!: () => void

    mocks.uploadResume.mockImplementation(
      () => new Promise<void>(resolve => (resolver = resolve))
    )
    montar(true)

    const arquivo = await escolherArquivo(
      'curriculo-novo.pdf',
      'application/pdf'
    )

    expect(screen.getByText('curriculo-novo.pdf')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Upload ptBR' }))

    expect(mocks.uploadResume).toHaveBeenCalledTimes(1)
    expect(mocks.uploadResume).toHaveBeenCalledWith('ptBR', arquivo)
    expect(await screen.findByText('Enviando…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled()

    resolver()

    // assentar o ciclo async do onSuccess (notice + reset + invalidação) fora
    // do act, como o runtime real faria, antes de ler o estado final
    await new Promise(resolve => setTimeout(resolve, 300))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Português (ptBR) enviado com sucesso.'
    )
    // a escolha de arquivo é descartada depois do envio; sem arquivo o
    // botão volta a ficar desabilitado até nova escolha
    expect(screen.getByText('curriculo_ptBR.pdf')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload ptBR' })).toBeDisabled()
  })

  it('erro do servidor substitui a dica e mantém o arquivo escolhido', async () => {
    mocks.getResumeUrl.mockReturnValue(undefined)
    mocks.uploadResume.mockRejectedValue(new Error('Arquivo grande'))
    montar(false)

    await escolherArquivo('curriculo.pdf', 'application/pdf')
    await userEvent.click(screen.getByRole('button', { name: 'Upload ptBR' }))

    expect(await screen.findByText('Arquivo grande')).toBeInTheDocument()
    expect(mocks.uploadResume).toHaveBeenCalledTimes(1)
    expect(screen.getByText('curriculo.pdf')).toBeInTheDocument()
  })
})
