import { useQuery } from '@tanstack/react-query'
import { searchSuggest, searchArticles } from './api'

export const searchKeys = {
  all: ['search'] as const,
  suggest: (q: string) => [...searchKeys.all, 'suggest', q] as const,
  articles: (q: string) => [...searchKeys.all, 'articles', q] as const,
}

export function useSearchSuggest(q: string) {
  return useQuery({
    queryKey: searchKeys.suggest(q),
    queryFn: () => searchSuggest(q),
    enabled: q.trim().length > 0,
    staleTime: 60_000,
  })
}

export function useSearchArticles(q: string, params: { page_size?: number } = {}) {
  return useQuery({
    queryKey: searchKeys.articles(q + ':' + (params.page_size ?? '')),
    queryFn: () => searchArticles(q, params),
    enabled: q.trim().length > 0,
  })
}
