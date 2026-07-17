import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getCurrentUser } from '@/entities/user'
import { getAuthToken } from '@/shared/api'
import type { User } from '@/entities/user'

interface AuthState {
  user: User | null
  loading: boolean
  isAuthed: boolean
  /** Store a TokenPair returned from login/register and refetch the user. */
  setToken: (tokens: { access_token: string; refresh_token?: string }) => void
  /** Refetch current user from /users. */
  refreshUser: () => Promise<void>
  /** Clear token + user (logout). */
  signOut: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  async function refreshUser() {
    if (!getAuthToken()) {
      setUser(null)
      return
    }
    try {
      const u = await getCurrentUser()
      setUser(u)
    } catch {
      setUser(null)
    }
  }

  // On mount: if a token exists, resolve the user.
  useEffect(() => {
    let active = true
    ;(async () => {
      if (!getAuthToken()) {
        if (active) setLoading(false)
        return
      }
      try {
        const u = await getCurrentUser()
        if (active) setUser(u)
      } catch {
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  function setToken(tokens: { access_token: string; refresh_token?: string }) {
    localStorage.setItem('auth_tokens', JSON.stringify(tokens))
    void refreshUser()
  }

  function signOut() {
    localStorage.removeItem('auth_tokens')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthed: !!user, setToken, refreshUser, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
