export interface Article {
  id: number
  title: string
  summary: string
  content: string
  cover_image: string | null
  category: string
  author_id: number
  published_at: string | null
  view_count: number
  like_count: number
  collect_count: number
  status: 'draft' | 'published' | 'archived'
}

export interface ArticleListParams {
  page?: number
  page_size?: number
  category?: string
  sort?: 'latest' | 'popular' | 'most_liked'
  q?: string
}

export interface PaginatedArticles {
  data: Article[]
  total: number
  page: number
  page_size: number
}
