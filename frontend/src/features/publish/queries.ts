import { useMutation } from '@tanstack/react-query'
import { publishArticle } from './api'
import type { PublishArticleRequest } from './types'

export function usePublishArticle() {
  return useMutation({
    mutationFn: (input: PublishArticleRequest) => publishArticle(input),
  })
}
