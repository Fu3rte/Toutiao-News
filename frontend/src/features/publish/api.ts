import { api } from '@/shared/api/client'
import type { Article } from '@/entities/article/types'
import type { PublishArticleRequest } from './types'

export function publishArticle(input: PublishArticleRequest) {
  return api.post<Article>('/news', input)
}
