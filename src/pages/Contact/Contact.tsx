import SocialIcons from '@/components/Icons/Icons_social'
import type { TLanguage } from '@/@types/portfolio.entity'
import { usePageMeta, type LocalizedPageMeta } from '@/seo'
import { useLanguage } from '@/store/language.store'
import StyledContact from './contact.style'

const META: LocalizedPageMeta = {
  ptBR: {
    title: 'Contato | Erik Ferreira Lima',
    description:
      'Onde encontrar Erik Ferreira Lima: LinkedIn, GitHub e Instagram.'
  },
  enUS: {
    title: 'Contact | Erik Ferreira Lima',
    description:
      'Where to find Erik Ferreira Lima: LinkedIn, GitHub and Instagram.'
  }
}

const HEADINGS: Record<TLanguage, string> = {
  ptBR: 'Onde me encontrar',
  enUS: 'Where to find me'
}

const TEXTS: Record<TLanguage, string> = {
  ptBR: 'Me chama por qualquer uma das redes abaixo.',
  enUS: 'Reach me through any of the networks below.'
}

/**
 * Página real de contato. O item "Contato" do menu segue sendo o botão que
 * abre os ícones no header (comportamento testado); esta rota existe para o
 * link direto, a barra mobile e marcadores — antes ela caía no ErrorScreen.
 */
function ContactPage() {
  const { language } = useLanguage()
  usePageMeta(META, '/contact')

  return (
    <StyledContact>
      <h1>{HEADINGS[language]}</h1>
      <p>{TEXTS[language]}</p>
      <SocialIcons />
    </StyledContact>
  )
}

export default ContactPage
