import { useMutation } from '@tanstack/react-query'
import { updateCurrentUser } from '@/entities/user/api'
import type { UpdateUserProfileRequest } from '@/entities/user/types'

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (patch: UpdateUserProfileRequest) => updateCurrentUser(patch),
  })
}
