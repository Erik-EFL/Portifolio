import styled from 'styled-components'

/**
 * Banner do estado de erro da API (rows indisponível). Sai do fluxo em
 * propósito: em fluxo (header → banner → main) ele entra DEPOIS da primeira
 * pintura e empurra o layout inteiro +40px — o maior deslocamento medido no
 * PERF-03 do board Lighthouse. Absoluto logo abaixo do header sticky (100px),
 * ele lê como toast e nenhuma posição depende do banner entrar ou sair.
 */
export const ErrorBanner = styled.p`
  position: absolute;
  top: 100px;
  left: 0;
  right: 0;
  z-index: 900;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0;
  padding: 8px 16px;
  background: ${({ theme }) => theme.semantic.surfaceElevated};
  color: ${({ theme }) => theme.semantic.text};
  border-bottom: 1px solid ${({ theme }) => theme.semantic.border};
`
