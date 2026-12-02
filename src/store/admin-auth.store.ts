import { create } from 'zustand'
import {
  AdminAuthUser,
  clearSupabaseAuthSession,
  subscribeSupabaseAuth
} from '@/services/supabase-auth.service'

interface AdminAuthState {
  user: AdminAuthUser | null
  setUser: (user: AdminAuthUser) => void
  signOut: () => void
}

export const useAdminAuthStore = create<AdminAuthState>()(set => {
  // O cliente supabase-js emite INITIAL_SESSION logo na criação: a store
  // hidrata a sessão persistida (e reage a SIGNED_IN/SIGNED_OUT).
  try {
    subscribeSupabaseAuth(user => set({ user }))
  } catch {
    // Sem PORTFOLIO_SUPABASE_URL/anon (testes, preview sem configuração) a UI fica
    // no formulário de login: o servidor continua sendo quem autoriza.
  }

  return {
    user: null,
    setUser: user => set({ user }),
    signOut: () => {
      void clearSupabaseAuthSession()
      set({ user: null })
    }
  }
})
