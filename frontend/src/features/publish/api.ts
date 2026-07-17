import { api } from '@/shared/api'
import type { components } from '@/shared/api/types'
import type { Article } from '@/entities/article'

export function publishArticle(input: components['schemas']['PublishArticleRequest']) {
  return api.post<Article>('/news', input)
}
