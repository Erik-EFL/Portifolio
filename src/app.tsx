import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from 'styled-components'
import { PageFallback } from '@/components/Skeleton'
import { GlobalStyle } from '@/Styles/global-style'
import { useTheme } from '@/context/theme.context'
import { router } from './routes'

// O mapa de rotas vive na pasta `src/routes/` (router + layout público);
// aqui fica só o shell de providers que embala o app inteiro.
export function App() {
  const { theme } = useTheme()

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Suspense fallback={<PageFallback />}>
        <RouterProvider router={router} />
      </Suspense>
    </ThemeProvider>
  )
}
