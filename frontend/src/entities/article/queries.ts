import { useQuery, useInfiniteQuery } from '@tanstack/react-query'
import { listArticles, getArticle } from './api'
import type { ArticleListParams } from './types'

export const articleKeys = {
  all: ['articles'] as const,
  feed: (category: string) => [...articleKeys.all, 'feed', category] as const,
  list: (params: ArticleListParams) => [...articleKeys.all, 'list', params] as const,
  detail: (id: number) => [...articleKeys.all, 'detail', id] as const,
}

const PAGE_SIZE = 10

/** Infinite-scroll feed for the home screen. */
export function useArticleFeed(category: string) {
  return useInfiniteQuery({
    queryKey: articleKeys.feed(category),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      listArticles({ page: pageParam, page_size: PAGE_SIZE, ...(category ? { category } : {}) }),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((n, p) => n + p.data.length, 0)
      return loaded < lastPage.total ? allPages.length + 1 : undefined
    },
  })
}

/** Single-page article list (discover, related, collections). */
export function useArticles(params: ArticleListParams = {}) {
  return useQuery({
    queryKey: articleKeys.list(params),
    queryFn: () => listArticles(params),
  })
}

export function useArticle(id: number) {
  return useQuery({
    queryKey: articleKeys.detail(id),
    queryFn: () => getArticle(id),
    enabled: !!id,
  })
}
