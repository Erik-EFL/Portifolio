import React from 'react'
import { createRoot } from 'react-dom/client'

import 'remixicon/fonts/remixicon.css'

import { App } from './app'
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query'
import { ContextProvider } from './context/index.context'
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary'
import { captureError, initTelemetry, telemetryPath } from '@/telemetry'
import { initWebVitals } from '@/telemetry/web-vitals'

// Telemetria global, uma instalação por boot: erros de script + listeners de
// fetch rejeitado, e os Core Web Vitals de navegação real. /admin rotula a
// origem como 'admin', o resto do site como 'front'.
const telemetrySource =
  telemetryPath(window.location.pathname, import.meta.env.BASE_URL) === '/admin'
    ? 'admin'
    : 'front'
initTelemetry(telemetrySource)
void initWebVitals(telemetrySource)

// Falhas de query/mutation do react-query são erros TRATADOS (não chegam aos
// listeners globais): relatar aqui, com a rota do momento. O throttle do
// captureError evita tempestade quando o retry re-tenta a mesma falha.
const tagError = (kind: 'query' | 'mutation') => (error: unknown) => {
  captureError(error, {
    path: telemetryPath(window.location.pathname),
    extra: { kind }
  })
}

const queryClient = new QueryClient({
  mutationCache: new MutationCache({ onError: tagError('mutation') }),
  queryCache: new QueryCache({ onError: tagError('query') })
})

const container = document.getElementById('root')

if (!container) {
  throw new Error('Elemento #root não encontrado em index.html.')
}

createRoot(container).render(
  <QueryClientProvider client={queryClient}>
    <React.StrictMode>
      <ErrorBoundary>
        <ContextProvider>
          <App />
        </ContextProvider>
      </ErrorBoundary>
    </React.StrictMode>
  </QueryClientProvider>
)
