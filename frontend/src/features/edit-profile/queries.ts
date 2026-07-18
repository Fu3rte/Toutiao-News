import { useMutation } from '@tanstack/react-query'
import { updateCurrentUser } from '@/entities/user'
import type { components } from '@/shared/api/types'

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (patch: components['schemas']['UpdateProfileRequest']) => updateCurrentUser(patch),
  })
}
