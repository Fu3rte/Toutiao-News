import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getArticleStatus, likeArticle, unlikeArticle, collectArticle, uncollectArticle } from './api'
import type { ArticleStatus } from '@/entities/article'

const articleInteractionKeys = {
  status: (id: number) => ['article-interactions', 'status', id] as const,
}

export function useArticleStatus(id: number, enabled: boolean) {
  return useQuery({
    queryKey: articleInteractionKeys.status(id),
    queryFn: () => getArticleStatus(id),
    enabled: enabled && !!id,
    placeholderData: { liked: false, collected: false },
  })
}

export function useToggleLike(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (liked: boolean) => (liked ? unlikeArticle(id) : likeArticle(id)),
    onMutate: async (liked) => {
      await qc.cancelQueries({ queryKey: articleInteractionKeys.status(id) })
      const prev = qc.getQueryData<ArticleStatus>(articleInteractionKeys.status(id))
      qc.setQueryData<ArticleStatus>(articleInteractionKeys.status(id), (old) => ({ ...old!, liked: !liked }))
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(articleInteractionKeys.status(id), ctx.prev)
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: articleInteractionKeys.status(id) })
    },
  })
}

export function useToggleCollect(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (collected: boolean) => (collected ? uncollectArticle(id) : collectArticle(id)),
    onMutate: async (collected) => {
      await qc.cancelQueries({ queryKey: articleInteractionKeys.status(id) })
      const prev = qc.getQueryData<ArticleStatus>(articleInteractionKeys.status(id))
      qc.setQueryData<ArticleStatus>(articleInteractionKeys.status(id), (old) => ({ ...old!, collected: !collected }))
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(articleInteractionKeys.status(id), ctx.prev)
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: articleInteractionKeys.status(id) })
    },
  })
}
