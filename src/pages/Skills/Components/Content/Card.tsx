import { useMemo } from 'react'
import { SkillsSkeleton } from '@/components/Skeleton'
import {
  CardHeader,
  CardStyled,
  DecorationsLayer,
  Dot,
  SkillBadge,
  SkillRow,
  SkillsContent,
  SkillsGrid,
  SkillsList
} from './Card.styled'
import { Skill, SkillCategory, TLanguage } from '@/@types/portfolio.entity'
import { useLanguage } from '@/store/language.store'

/**
 * Só quem tem `level` numérico ganha etiqueta de nível. O critério antecessor
 * era comparar o título da categoria com uma lista fixa em inglês
 * ("Languages", "Others") — nunca batia com o dado real ("Idiomas", "Outras
 * habilidades") e sobravam fileiras de notas vazias nas categorias sem nota.
 */
const hasNumericLevel = (skill: Skill): boolean =>
  typeof skill.level === 'number'

/** Quantidade de bolinhas decorativas por lado. */
const DOTS_PER_SIDE = 3

/**
 * Equivalência da nota numérica (o `level` 1-5 que o banco e o painel guardam)
 * em palavra: 1-2 básico, 3 intermediário, 4-5 avançado. Antes os cards
 * desenhavam estrelas (`role="img"` + "5 Stars" no leitor de tela); o rótulo
 * em texto descreve a competência sem inferência e sem exigir um dado novo
 * (anos reais por tecnologia não existem no modelo).
 */
const LEVEL_BAND_LABELS: Record<TLanguage, readonly [string, string, string]> =
  {
    ptBR: ['Básico', 'Intermediário', 'Avançado'],
    enUS: ['Basic', 'Intermediate', 'Advanced']
  }

const levelBandLabel = (level: number, language: TLanguage): string => {
  const band = level <= 2 ? 0 : level <= 3 ? 1 : 2
  return LEVEL_BAND_LABELS[language][band]
}

/** Rótulo do cabeçalho; some nas categorias sem nota nenhuma. */
const LEVEL_HEADER_LABEL: Record<TLanguage, string> = {
  ptBR: 'Nível',
  enUS: 'Level'
}

interface IDecoration {
  id: number
  top: string
  left: string
  size: number
}

const randomInt = (min: number, max: number): number =>
  Math.round(min + Math.random() * (max - min))

/**
 * Sorteia as bolinhas uma vez por montagem (useMemo de deps vazia). Os cards
 * ficam um embaixo do outro ocupando toda a largura, então as posições se
 * concentram nas margens/beiradas: no meio elas apareceriam só como um brilho
 * desfocado atrás do vidro.
 */
const useRandomDecorations = (): IDecoration[] =>
  useMemo(() => {
    const dots: IDecoration[] = []

    for (let index = 0; index < DOTS_PER_SIDE; index += 1) {
      // Cada bolinha fica na sua faixa vertical (4-28%, 34-58%, 64-88%) para
      // não empilharem duas no mesmo ponto por azar do sorteio.
      const faixa = 4 + index * 30

      dots.push({
        id: dots.length,
        top: `${randomInt(faixa, faixa + 24)}%`,
        left: `${randomInt(0, 6)}%`,
        size: randomInt(34, 78)
      })
      dots.push({
        id: dots.length,
        top: `${randomInt(faixa, faixa + 24)}%`,
        left: `${randomInt(94, 99)}%`,
        size: randomInt(34, 78)
      })
    }

    dots.push({
      id: dots.length,
      top: '2px',
      left: `${randomInt(10, 40)}%`,
      size: randomInt(40, 70)
    })
    dots.push({
      id: dots.length,
      top: 'calc(100% - 76px)',
      left: `${randomInt(55, 88)}%`,
      size: randomInt(40, 70)
    })

    return dots
  }, [])

const Card = () => {
  const { data, isLoading, language } = useLanguage()
  const decorations = useRandomDecorations()

  const { skillsDetails } = data

  if (isLoading) return <SkillsSkeleton />

  return (
    <SkillsContent as='div'>
      <SkillsList>
        <DecorationsLayer aria-hidden='true' data-testid='skills-decorations'>
          {decorations.map(dot => (
            <Dot
              key={dot.id}
              $top={dot.top}
              $left={dot.left}
              $size={dot.size}
            />
          ))}
        </DecorationsLayer>
        {skillsDetails?.map(
          (category: SkillCategory, categoryIndex: number) => (
            <CardStyled
              key={`${category.title}-${categoryIndex}`}
              aria-label={category.title}
            >
              <CardHeader>
                <h2>{category.title}</h2>
                <p>
                  {category.skills.some(hasNumericLevel)
                    ? LEVEL_HEADER_LABEL[language]
                    : ''}
                </p>
              </CardHeader>
              <SkillsGrid>
                {category.skills.map((skill: Skill, skillIndex: number) => (
                  <SkillRow key={`${skill.name}-${skillIndex}`}>
                    <h3>{skill.name}</h3>
                    {hasNumericLevel(skill) ? (
                      <SkillBadge>
                        {levelBandLabel(Number(skill.level), language)}
                      </SkillBadge>
                    ) : null}
                  </SkillRow>
                ))}
              </SkillsGrid>
            </CardStyled>
          )
        )}
      </SkillsList>
    </SkillsContent>
  )
}

export default Card
