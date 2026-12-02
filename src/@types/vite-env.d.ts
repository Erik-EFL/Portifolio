/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly PORTFOLIO_ADMIN_API_URL?: string
  readonly PORTFOLIO_SUPABASE_URL?: string
  readonly PORTFOLIO_SUPABASE_ANON_KEY?: string
  readonly PORTFOLIO_ANALYTICS?: string
  readonly PORTFOLIO_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
