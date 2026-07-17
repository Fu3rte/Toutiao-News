import { api } from '@/shared/api'
import type { components } from '@/shared/api/types'

type TokenPair = components['schemas']['TokenPair']

export function login(username: string, password: string) {
  return api.post<TokenPair>('/auth/login', { username, password })
}

export function register(username: string, email: string, password: string) {
  return api.post<{ id: number }>('/auth/register', { username, email, password })
}

export function forgotPassword(email: string) {
  return api.post<{ ok: true }>('/auth/password/forgot', { email })
}

export function resetPassword(token: string, newPassword: string) {
  return api.post<{ ok: true }>('/auth/password/reset', { token, new_password: newPassword })
}
