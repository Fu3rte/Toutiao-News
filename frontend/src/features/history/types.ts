import type { Article } from '@/entities/article/types'

export interface HistoryParams {
  page?: number
  page_size?: number
}

export interface HistoryResult {
  data: Article[]
  total: number
}
