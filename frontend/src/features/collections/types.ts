import type { Article } from '@/entities/article/types'

export interface CollectionParams {
  page?: number
  page_size?: number
  folder_id?: number
}

export interface CollectionResult {
  data: Article[]
  total: number
}
