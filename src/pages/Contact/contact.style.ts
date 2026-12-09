import styled from 'styled-components'

/**
 * Tela de contato: bloco central com os ícones sociais (mesmo componente do
 * header). Cores herdadas do body — o texto precisa apenas do layout.
 */
const ContactSection = styled.article`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  min-height: 65vh;
  padding: 2rem 1.5rem;
  text-align: center;

  h1 {
    margin: 0;
    font-size: 2rem;
  }

  p {
    margin: 0;
    max-width: 28rem;
    opacity: 0.85;
  }

  ul {
    margin: 0;
    padding: 0;
    display: flex;
    gap: 1.25rem;
    list-style: none;
  }

  ul a {
    font-size: 2rem;
    display: inline-block;
    transition: transform 0.2s ease, opacity 0.2s ease;
  }

  ul a:hover {
    transform: translateY(-3px);
    opacity: 0.85;
  }
`

export default ContactSection
