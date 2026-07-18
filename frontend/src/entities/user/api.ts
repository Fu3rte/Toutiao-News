import { api } from '@/shared/api/client'
import type { UpdateUserProfileRequest, User } from './types'

export function getCurrentUser() {
  return api.get<User>('/users')
}

export function updateCurrentUser(patch: UpdateUserProfileRequest) {
  return api.patch<User>('/users', patch)
}
