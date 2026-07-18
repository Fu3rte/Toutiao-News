import { api } from '@/shared/api'
import type { Article } from '@/entities/article'

export function listCollections(params: { page?: number; page_size?: number; folder_id?: number } = {}) {
  return api.get<{ data: Article[]; total: number }>(
    '/users/collections',
    params as Record<string, string | number | boolean | undefined>,
  )
}
