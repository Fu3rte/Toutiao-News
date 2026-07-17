import { api } from '@/shared/api'
import type { Article } from '@/entities/article'

export function getHistory(params: { page?: number; page_size?: number } = {}) {
  return api.get<{ data: Article[]; total: number }>(
    '/users/history',
    params as Record<string, string | number | boolean | undefined>,
  )
}

export function clearHistory() {
  return api.del<{ ok: true }>('/users/history')
}
