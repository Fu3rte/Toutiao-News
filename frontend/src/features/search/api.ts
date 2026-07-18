import { api } from '@/shared/api/client'
import type { SearchArticlesParams, SearchResult, SearchSuggestions } from './types'

export function searchSuggest(q: string) {
  return api.get<SearchSuggestions>('/search/suggest', { q })
}

export function searchArticles(q: string, params: SearchArticlesParams = {}) {
  return api.get<SearchResult>(
    '/search/articles',
    { q, ...params } as Record<string, string | number | boolean | undefined>,
  )
}
