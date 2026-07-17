import { api } from '@/shared/api'
import type { Article } from './types'

export interface ArticleListParams {
  page?: number
  page_size?: number
  category?: string
  sort?: 'latest' | 'popular' | 'most_liked'
  q?: string
}

export function listArticles(params: ArticleListParams = {}) {
  return api.get<{ data: Article[]; total: number; page: number; page_size: number }>(
    '/news',
    params as Record<string, string | number | boolean | undefined>,
  )
}

export function getArticle(id: number) {
  return api.get<Article>(`/news/${id}`)
}

export function getArticleStatus(id: number) {
  return api.get<import('./types').ArticleStatus>(`/news/${id}/status`)
}
