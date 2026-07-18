import { api } from '@/shared/api/client'
import type { Article, ArticleListParams, PaginatedArticles } from './types'

export function listArticles(params: ArticleListParams = {}) {
  return api.get<PaginatedArticles>(
    '/news',
    params as Record<string, string | number | boolean | undefined>,
  )
}

export function getArticle(id: number) {
  return api.get<Article>(`/news/${id}`)
}
