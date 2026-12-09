import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SkillCategory } from '@/@types/portfolio.entity'
import type { DataSectionKey } from '@/services/portfolio-data.service'
import {
  createItemTemplate,
  FieldEditor,
  ItemEditor,
  ObjectListEditor,
  SkillsListEditor,
  StringListEditor,
  VisualEditor
} from './Admin.editors'

/*
 * Editoras são controladas pelo pai: casos de digitação multitecla usam um
 * componente de estado no teste (o mesmo padrão do SectionEditor); ações de
 * um clique só (remover, adicionar, clicar em nível) usam spies.
 */

const listaUnica: SkillCategory[] = [
  {
    title: 'Ferramentas',
    translations: { enUS: 'Ferramentas' },
    skills: [{ name: 'VS Code', level: 5 }]
  }
]

const ListaDeObjetosEstado = ({ initial }: { initial: unknown[] }) => {
  const [rows, setRows] = useState(initial)

  return (
    <ObjectListEditor
      rows={rows}
      label='Habilidades'
      disabled={false}
      onChange={setRows}
    />
  )
}

const ListaDeLinhasEstado = ({ initial }: { initial: unknown[] }) => {
  const [lines, setLines] = useState(initial)

  return (
    <StringListEditor
      lines={lines}
      label='Linhas'
      disabled={false}
      onChange={setLines}
    />
  )
}

const CategoriasEstado = ({ initial }: { initial: SkillCategory[] }) => {
  const [categorias, setCategorias] = useState(initial)

  return (
    <SkillsListEditor
      categories={categorias}
      disabled={false}
      onChange={setCategorias}
    />
  )
}

const SecaoVisualEstado = ({
  keyName,
  initial
}: {
  keyName: DataSectionKey
  initial: unknown
}) => {
  const [section, setSection] = useState(initial)

  return (
    <VisualEditor
      keyName={keyName}
      section={section}
      disabled={false}
      onChange={setSection}
    />
  )
}

const CampoEstado = ({ initial }: { initial: unknown }) => {
  const [value, setValue] = useState(initial)

  return (
    <FieldEditor
      field='nivel'
      value={value}
      disabled={false}
      onChange={setValue}
    />
  )
}

describe('Admin / FieldEditor (roteamento por tipo)', () => {
  it('array de objetos usa o editor de lista de objetos', () => {
    render(
      <FieldEditor
        field='skills'
        value={[{ name: 'React', level: 4 }]}
        disabled={false}
        onChange={() => undefined}
      />
    )

    expect(screen.getByLabelText('skills 1')).toHaveValue('React')
    expect(
      screen.getByRole('button', { name: 'React: nível 4 de 5' })
    ).toBeInTheDocument()
    expect(screen.getByText('4/5')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Adicionar skills' })
    ).toBeInTheDocument()
  })

  it('array de strings usa o editor de listas de linhas', () => {
    render(
      <FieldEditor
        field='description'
        value={['Boa', 'Comunicação']}
        disabled={false}
        onChange={() => undefined}
      />
    )

    expect(screen.getByLabelText('description 1')).toHaveValue('Boa')
    expect(screen.getByLabelText('description 2')).toHaveValue('Comunicação')
    expect(
      screen.getByRole('button', { name: 'Adicionar linha em description' })
    ).toBeInTheDocument()
  })

  it('número vira input numérico editável', async () => {
    render(<CampoEstado initial={3} />)

    const campo = screen.getByLabelText('nivel')

    expect(campo).toHaveValue(3)

    await userEvent.clear(campo)
    await userEvent.type(campo, '7')

    expect(campo).toHaveValue(7)
  })

  it('booleano vira checkbox e reporta o novo estado', async () => {
    const onChange = vi.fn()

    render(
      <FieldEditor
        field='ativo'
        value={false}
        disabled={false}
        onChange={onChange}
      />
    )

    const caixa = screen.getByRole('checkbox')

    expect(caixa).not.toBeChecked()
    await userEvent.click(caixa)

    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('texto vai ao InlineInput', () => {
    render(
      <FieldEditor
        field='name'
        value='Inicio'
        disabled={false}
        onChange={() => undefined}
      />
    )

    expect(screen.getByLabelText('name')).toHaveValue('Inicio')
  })

  it('valor fora dos tipos escalar cai no InlineInput com o JSON do valor', () => {
    render(
      <FieldEditor
        field='legado'
        value={null}
        disabled={false}
        onChange={() => undefined}
      />
    )

    expect(screen.getByLabelText('legado')).toHaveValue('null')
  })
})

describe('Admin / ObjectListEditor', () => {
  it('editar nome e nível aplica o patch na linha certa', async () => {
    render(<ListaDeObjetosEstado initial={[{ name: 'X', level: 3 }]} />)

    const nome = screen.getByLabelText('Habilidades 1')

    await userEvent.clear(nome)
    await userEvent.type(nome, 'React')

    // o rename muda o label do medidor que aponta para a mesma linha
    expect(screen.getByLabelText('Habilidades 1')).toHaveValue('React')
    await userEvent.click(
      screen.getByRole('button', { name: 'React: nível 2 de 5' })
    )

    expect(screen.getByText('2/5')).toBeInTheDocument()
  })

  it('remover linha conserva as outras', async () => {
    render(
      <ListaDeObjetosEstado
        initial={[
          { name: 'React', level: 4 },
          { name: 'Vite', level: 3 }
        ]}
      />
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover Habilidades 1' })
    )

    expect(screen.getByLabelText('Habilidades 1')).toHaveValue('Vite')
    expect(screen.getByText('3/5')).toBeInTheDocument()
  })

  it('adicionar linha espelha os tipos do exemplo na nova linha', async () => {
    const onChange = vi.fn()

    render(
      <ObjectListEditor
        rows={[{ name: 'React', level: 4, ativo: true }]}
        label='Habilidades'
        disabled={false}
        onChange={onChange}
      />
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Adicionar habilidades' })
    )

    // amostra: string → '', number → 1, boolean → false (e nada mais)
    expect(onChange).toHaveBeenLastCalledWith([
      { name: 'React', level: 4, ativo: true },
      { name: '', level: 1, ativo: false }
    ])
  })

  it('lista vazia vem com uma nova linha com nome em branco', async () => {
    const onChange = vi.fn()

    render(
      <ObjectListEditor
        rows={[]}
        label='Habilidades'
        disabled={false}
        onChange={onChange}
      />
    )

    expect(screen.getByText('Habilidades')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Remover Habilidades 1' })
    ).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Adicionar habilidades' })
    )

    expect(onChange).toHaveBeenLastCalledWith([{ name: '' }])
  })
})

describe('Admin / StringListEditor', () => {
  it('linhas não-texto saem serializadas', () => {
    render(<ListaDeLinhasEstado initial={['primeira', 42]} />)

    expect(screen.getByLabelText('Linhas 1')).toHaveValue('primeira')
    expect(screen.getByLabelText('Linhas 2')).toHaveValue('42')
  })

  it('digitar, adicionar e remover linhas', async () => {
    render(<ListaDeLinhasEstado initial={['primeira']} />)

    await userEvent.type(screen.getByLabelText('Linhas 1'), ' de texto')
    expect(screen.getByLabelText('Linhas 1')).toHaveValue('primeira de texto')

    await userEvent.click(
      screen.getByRole('button', { name: 'Adicionar linha em Linhas' })
    )
    expect(screen.getByLabelText('Linhas 2')).toHaveValue('')

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover Linhas 1' })
    )

    // a linha em branco (antes segunda) é a primeira agora
    expect(screen.getByLabelText('Linhas 1')).toHaveValue('')
    expect(screen.queryByLabelText('Linhas 2')).not.toBeInTheDocument()
  })
})

describe('Admin / ItemEditor', () => {
  it('edita o título e os campos, sem duplicar o título', () => {
    const onChange = vi.fn()

    render(
      <ItemEditor
        item={{ title: 'Projeto X', name: 'x' }}
        index={0}
        disabled={false}
        onChange={onChange}
        onRemove={() => undefined}
      />
    )

    expect(screen.getByLabelText('Título do item')).toHaveValue('Projeto X')
    expect(screen.getByLabelText('name')).toHaveValue('x')
    expect(screen.queryByLabelText('title')).not.toBeInTheDocument()
  })

  it('item sem título mostra o índice e edita os campos', async () => {
    const onChange = vi.fn()

    render(
      <ItemEditor
        item={{ name: 'Inicio', link: '/' }}
        index={0}
        disabled={false}
        onChange={onChange}
        onRemove={() => undefined}
      />
    )

    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.queryByLabelText('Título do item')).not.toBeInTheDocument()
    expect(screen.getByLabelText('name')).toHaveValue('Inicio')

    await userEvent.type(screen.getByLabelText('name'), 'z')

    expect(onChange).toHaveBeenLastCalledWith({ name: 'Inicioz', link: '/' })
  })

  it('remove o item pelo botão de lixeira', async () => {
    const onRemove = vi.fn()

    render(
      <ItemEditor
        item={{ title: 'Projeto X' }}
        index={0}
        disabled={false}
        onChange={() => undefined}
        onRemove={onRemove}
      />
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover item 1' })
    )

    expect(onRemove).toHaveBeenCalledTimes(1)
  })
})

describe('Admin / createItemTemplate', () => {
  it('templates por chave de seção', () => {
    expect(createItemTemplate('navigation')).toEqual({ name: '', link: '' })
    expect(createItemTemplate('footer')).toEqual({ name: '', link: '' })
    expect(createItemTemplate('footerCopyright')).toEqual({ copyright: '' })
    expect(createItemTemplate('home')).toEqual({
      circle: '',
      name: '',
      title: '',
      description: [''],
      link: ''
    })
    expect(createItemTemplate('about')).toEqual({ description: [''] })
    expect(createItemTemplate('skillsDetails')).toEqual({
      title: 'Nova categoria',
      skills: [{ name: 'Nova habilidade', level: 3 }]
    })
  })
})

describe('Admin / SkillsListEditor', () => {
  it('uma lista única: título base, tradução opcional e contagem', async () => {
    render(<CategoriasEstado initial={listaUnica} />)

    expect(
      screen.getByLabelText('Título da categoria 1 (português)')
    ).toHaveValue('Ferramentas')
    expect(
      screen.getByLabelText('Tradução em inglês do título da categoria 1')
    ).toHaveValue('Ferramentas')
    expect(screen.getByText('1 skill')).toBeInTheDocument()

    // limpa a tradução da categoria: volta ao texto base e apaga a chave
    const trad = screen.getByLabelText(
      'Tradução em inglês do título da categoria 1'
    )
    await userEvent.clear(trad)

    expect(trad).toHaveValue('')
  })

  it('tradução de skill grava na entrada e limpar apaga a chave', async () => {
    render(<CategoriasEstado initial={listaUnica} />)

    const tradSkill = screen.getByLabelText('Tradução em inglês da skill 1')

    expect(tradSkill).toHaveValue('')

    await userEvent.type(tradSkill, 'VSCode')
    expect(tradSkill).toHaveValue('VSCode')

    // limpar derruba a tradução: o campo volta a estar vazio (sem chave)
    await userEvent.clear(tradSkill)
    expect(tradSkill).toHaveValue('')
  })

  it('adicionar skill segue o padrão da categoria (com nível/sem nível)', async () => {
    render(
      <CategoriasEstado
        initial={[
          { title: 'Ferramentas', skills: [{ name: 'VS Code', level: 5 }] },
          { title: 'Vazia', skills: [{ name: 'Item' }] }
        ]}
      />
    )

    // categoria com nível → próxima linha já nasce com nível
    await userEvent.click(
      screen.getAllByRole('button', { name: 'Adicionar skill' })[0]
    )
    expect(
      screen.getByLabelText('Nome da skill 2 (português)')
    ).toBeInTheDocument()
    expect(screen.getByLabelText('skill 2: nível 1 de 5')).toBeInTheDocument()

    // categoria sem nível → linha só com nome, sem medidor
    await userEvent.click(
      screen.getAllByRole('button', { name: 'Adicionar skill' })[1]
    )

    // a segunda categoria também tem uma "skill 2" com nome em branco
    expect(
      screen.getAllByLabelText('Nome da skill 2 (português)')
    ).toHaveLength(2)

    const medidores = screen.queryByRole('button', {
      name: 'Item: nível 5 de 5'
    })

    // a categoria sem nível não renderiza medidor nenhum
    expect(medidores).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'VS Code: nível 5 de 5' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'skill 2: nível 1 de 5' })
    ).toBeInTheDocument()
  })

  it('remover skill e categoria', async () => {
    render(<CategoriasEstado initial={listaUnica} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover VS Code' })
    )
    expect(screen.getByText('0 skills')).toBeInTheDocument()
    expect(
      screen.queryByLabelText('Nome da skill 1 (português)')
    ).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover Ferramentas' })
    )
    expect(
      screen.queryByLabelText('Título da categoria 1 (português)')
    ).not.toBeInTheDocument()
  })
})

describe('Admin / VisualEditor', () => {
  it('seção fora de formato avisa para consertar o JSON', () => {
    render(
      <VisualEditor
        keyName='navigation'
        section={{ invasor: 'um objeto' }}
        disabled={false}
        onChange={() => undefined}
      />
    )

    expect(
      screen.getByText(
        'Corrija o JSON ao lado para voltar a editar esta seção visualmente.'
      )
    ).toBeInTheDocument()
  })

  it('seção de skills usa a lista única e cria categoria pelo template', async () => {
    render(<SecaoVisualEstado keyName='skillsDetails' initial={listaUnica} />)

    expect(
      screen.getByText(
        'Uma lista só — o nome em português vale para o inglês também'
      )
    ).toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Adicionar categoria' })
    )

    expect(
      screen.getAllByLabelText('Título da categoria 2 (português)')
    ).toHaveLength(1)
    // a segunda categoria tem o template de skillsDetails
    expect(
      screen.getAllByLabelText('Nome da skill 1 (português)')[1]
    ).toHaveValue('Nova habilidade')
    expect(screen.getByText('3/5')).toBeInTheDocument()
  })

  it('seções por idioma mostram blocos, contagem e item criado no template', async () => {
    render(
      <SecaoVisualEstado
        keyName='navigation'
        initial={[
          { language: 'ptBR', items: [{ name: 'Inicio', link: '/' }] },
          { language: 'enUS', items: [] }
        ]}
      />
    )

    expect(screen.getByText('ptBR')).toBeInTheDocument()
    expect(screen.getByText('enUS')).toBeInTheDocument()
    expect(screen.getByText('1 item')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Nenhum item neste idioma. Crie o primeiro com o botão abaixo.'
      )
    ).toBeInTheDocument()

    // o botão do cabeçalho cria no primeiro bloco
    await userEvent.click(
      screen.getByRole('button', { name: 'Adicionar item · ptBR' })
    )

    expect(screen.getByText('2 itens')).toBeInTheDocument()
    expect(screen.getByText('Item 2')).toBeInTheDocument()
    // os dois itens do bloco: o novo vem com template navigation em branco
    expect(screen.getAllByLabelText('name')[0]).toHaveValue('Inicio')
    expect(screen.getAllByLabelText('name')[1]).toHaveValue('')
    expect(screen.getAllByLabelText('link')[1]).toHaveValue('')

    // o bloco vazio segue com sua contagem própria
    expect(
      screen.getAllByRole('button', { name: 'Adicionar item' }).length
    ).toBe(2)
    expect(screen.getByText('0 itens')).toBeInTheDocument()
  })
})
