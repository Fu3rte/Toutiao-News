export interface User {
  id: number
  username: string
  email: string
  avatar: string | null
  bio: string | null
  created_at: string
}

export interface UpdateUserProfileRequest {
  avatar?: string | null
  bio?: string | null
}
