import { api } from '@/shared/api'
import type { Article } from '@/entities/article'

export function searchSuggest(q: string) {
  return api.get<{ suggestions: string[] }>('/search/suggest', { q })
}

export function searchArticles(q: string, params: { page?: number; page_size?: number; category?: string } = {}) {
  return api.get<{ hits: Article[]; total: number; page: number; page_size: number }>(
    '/search/articles',
    { q, ...params } as Record<string, string | number | boolean | undefined>,
  )
}
