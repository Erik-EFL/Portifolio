import {
  createClient,
  type AuthChangeEvent,
  type Session,
  type SupabaseClient
} from '@supabase/supabase-js'
import { isRecord } from '@/utils/is-record'

/**
 * A identidade conectada é espelhada aqui para que a UI hidrate de forma
 * sincrona. O token de acesso fica na persistência do supabase-js e sempre é
 * coletado na hora pela `getSupabaseAccessToken`; o servidor verifica a
 * assinatura e a allowlist de admins.
 */
const SESSION_MIRROR_KEY = 'portfolio.supabase-auth-session'

export interface AdminAuthUser {
  uid: string
  email: string
}

const readSupabaseConfig = (): { url: string; anonKey: string } => {
  const url = import.meta.env.PORTFOLIO_SUPABASE_URL
  const anonKey = import.meta.env.PORTFOLIO_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      'Supabase Auth is not configured: set PORTFOLIO_SUPABASE_URL and PORTFOLIO_SUPABASE_ANON_KEY.'
    )
  }

  return { url, anonKey }
}

const AUTH_ERROR_MESSAGES: ReadonlyArray<{ match: RegExp; message: string }> = [
  {
    match: /invalid login credentials/i,
    message: 'Email or password is incorrect.'
  },
  {
    match: /email not confirmed/i,
    message: 'Confirm your email address before signing in.'
  },
  {
    match: /email logins are disabled/i,
    message: 'Email sign-in is not enabled in Supabase Authentication.'
  },
  {
    match: /user already registered/i,
    message: 'That email address already has an account.'
  },
  {
    match: /over request rate limit|too many/i,
    message: 'Too many attempts. Try again in a few minutes.'
  },
  {
    match: /unauthorized|provider/i,
    message: 'This sign-in method is not enabled in Supabase Authentication.'
  },
  {
    match: /Failed to fetch|NetworkError|network/i,
    message: 'Could not reach Supabase Authentication. Check your connection.'
  }
]

let cachedClient: SupabaseClient | null = null

const client = (): SupabaseClient => {
  if (!cachedClient) {
    const { url, anonKey } = readSupabaseConfig()
    // Persiste a sessão em localStorage e renova o token automaticamente;
    // `detectSessionInUrl` conclui links de verificação que voltam por URL
    // (confirmação de email, redefinição de senha).
    cachedClient = createClient(url, anonKey)
  }
  return cachedClient
}

const toAdminUser = (user: {
  id: string
  email?: string | null
}): AdminAuthUser => {
  if (!user.email) {
    throw new Error('The signed-in account has no email address.')
  }
  return { uid: user.id, email: user.email }
}

const describeAuthError = (error: unknown): Error => {
  const message =
    isRecord(error) && typeof error.message === 'string' ? error.message : ''
  const known = AUTH_ERROR_MESSAGES.find(({ match }) => match.test(message))
  if (known) return new Error(known.message)
  if (error instanceof Error && message) return error
  return new Error('Supabase Authentication failed.')
}

const readMirror = (): AdminAuthUser | null => {
  try {
    const raw = window.sessionStorage.getItem(SESSION_MIRROR_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      isRecord(parsed) &&
      typeof parsed.uid === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return { uid: parsed.uid, email: parsed.email }
    }
  } catch {
    return null
  }
  return null
}

const saveMirror = (user: AdminAuthUser): void => {
  try {
    window.sessionStorage.setItem(SESSION_MIRROR_KEY, JSON.stringify(user))
  } catch {
    // Storage pode estar indisponível (modo privado); o servidor autoriza igual.
  }
}

const forgetMirror = (): void => {
  try {
    window.sessionStorage.removeItem(SESSION_MIRROR_KEY)
  } catch {
    // Sem storage a sessão do cliente já é a única fonte.
  }
}

export const getStoredAdminUser = (): AdminAuthUser | null => readMirror()

export const signInWithEmailPassword = async (
  email: string,
  password: string
): Promise<AdminAuthUser> => {
  try {
    const { data, error } = await client().auth.signInWithPassword({
      email: email.trim(),
      password
    })
    if (error) throw error

    const sessionUser = data.user ?? data.session?.user
    if (!sessionUser)
      throw new Error('Supabase Authentication did not return a user.')
    const user = toAdminUser(sessionUser)
    saveMirror(user)
    return user
  } catch (error) {
    throw describeAuthError(error)
  }
}

/**
 * Token de acesso (JWT assinado pelo GoTrue) para o header Authorization das
 * rotas administrativas. Renova o token quando está perto de expirar: chamar a
 * API sem isso devolve 401 silencioso no meio de uma edição.
 */
export const getSupabaseAccessToken = async (): Promise<string> => {
  const auth = client().auth

  const { data } = await auth.getSession()
  const session = data.session
  if (!session?.access_token) {
    throw new Error('Sign in before making an admin request.')
  }

  const expiresAtMs = (session.expires_at ?? 0) * 1000
  if (expiresAtMs - Date.now() < 60_000) {
    const { data: refreshed } = await auth.refreshSession()
    const freshToken = refreshed.session?.access_token
    if (freshToken) return freshToken
  }

  if (!session.access_token.trim()) {
    throw new Error('Access token is missing or expired. Sign in again.')
  }
  return session.access_token
}

const userFromSession = (session: Session | null): AdminAuthUser | null => {
  try {
    return session?.user ? toAdminUser(session.user) : null
  } catch {
    return null
  }
}

/**
 * Hidratação e reação a mudanças de sessão (INITIAL_SESSION, SIGNED_IN,
 * SIGNED_OUT, TOKEN_REFRESHED...). Devolve a função de cancelamento.
 */
export const subscribeSupabaseAuth = (
  onChange: (user: AdminAuthUser | null) => void
): (() => void) => {
  const { data } = client().auth.onAuthStateChange(
    (_event: AuthChangeEvent, session: Session | null) => {
      const user = userFromSession(session)
      if (user) saveMirror(user)
      onChange(user ?? null)
    }
  )
  return () => data.subscription.unsubscribe()
}

export const clearSupabaseAuthSession = async (): Promise<void> => {
  forgetMirror()
  try {
    await client().auth.signOut()
  } catch {
    // Desconectar um cliente mal configurado não pode estourar erro na UI.
  }
}
