import { create } from 'zustand'
import { getCurrentUser } from '@/entities/user/api'
import { getAuthToken } from '@/shared/api/client'
import type { User } from '@/entities/user/types'

interface AuthState {
  user: User | null
  loading: boolean
  /** Store a TokenPair returned from login/register and refetch the user. */
  setToken: (tokens: { access_token: string; refresh_token?: string }) => void
  /** Refetch current user from /users. */
  refreshUser: () => Promise<void>
  /** Clear token + user (logout). */
  signOut: () => void
  /** On mount: if a token exists, resolve the user. */
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setToken: (tokens) => {
    localStorage.setItem('auth_tokens', JSON.stringify(tokens))
    void getCurrentUser()
      .then((u) => set({ user: u }))
      .catch(() => set({ user: null }))
  },
  refreshUser: async () => {
    if (!getAuthToken()) {
      set({ user: null })
      return
    }
    try {
      set({ user: await getCurrentUser() })
    } catch {
      set({ user: null })
    }
  },
  signOut: () => {
    localStorage.removeItem('auth_tokens')
    set({ user: null })
  },
  hydrate: () => {
    if (!getAuthToken()) {
      set({ loading: false })
      return
    }
    void getCurrentUser()
      .then((u) => set({ user: u, loading: false }))
      .catch(() => set({ user: null, loading: false }))
  },
}))

/** Auth store. `isAuthed` is derived from `user` (never stored, never drifts). */
export function useAuth() {
  const { user, loading, setToken, refreshUser, signOut, hydrate } = useAuthStore()
  return { user, loading, isAuthed: !!user, setToken, refreshUser, signOut, hydrate }
}
