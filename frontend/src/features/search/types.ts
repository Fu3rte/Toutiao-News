import type { Article } from '@/entities/article/types'

export interface SearchArticlesParams {
  page?: number
  page_size?: number
  category?: string
}

export interface SearchResult {
  hits: Article[]
  total: number
  page: number
  page_size: number
}

export interface SearchSuggestions {
  suggestions: string[]
}
