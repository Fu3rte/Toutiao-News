import { useMutation } from '@tanstack/react-query'
import { publishArticle } from './api'
import type { components } from '@/shared/api/types'

export function usePublishArticle() {
  return useMutation({
    mutationFn: (input: components['schemas']['PublishArticleRequest']) => publishArticle(input),
  })
}
