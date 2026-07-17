import { api } from '@/shared/api'
import type { components } from '@/shared/api/types'
import type { User } from './types'

export function getCurrentUser() {
  return api.get<User>('/users')
}

export function updateCurrentUser(patch: components['schemas']['UpdateProfileRequest']) {
  return api.patch<User>('/users', patch)
}
