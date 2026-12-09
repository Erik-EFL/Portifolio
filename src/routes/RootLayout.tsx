import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { PageFallback, SrOnly } from '@/components/Skeleton'
import NavMobile from '@/components/Mobile/Navegação.mobile'
import { usePageView } from '@/analytics'
import Footer from '@/components/Footer/Footer'
import Header from '@/components/Header/Header'
import { useTheme } from '@/context/theme.context'
import { useLanguage } from '@/store/language.store'
import { ErrorBanner } from '@/app.style'

function RootLayout() {
  const { switchTheme } = useTheme()
  const { isLoading, error, retry } = useLanguage()

  usePageView()

  return (
    <>
      <Header toggleTheme={switchTheme} />
      {isLoading && (
        <SrOnly role='status' aria-live='polite'>
          Loading portfolio content.
        </SrOnly>
      )}
      {error && (
        <ErrorBanner role='alert'>
          Portfolio API unavailable; showing local fallback.{' '}
          {error instanceof Error ? error.message : 'Unknown loading error.'}{' '}
          <button type='button' onClick={() => void retry()}>
            Retry
          </button>
        </ErrorBanner>
      )}
      <main>
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <NavMobile />
      <Footer toggleTheme={switchTheme} />
    </>
  )
}

export default RootLayout
