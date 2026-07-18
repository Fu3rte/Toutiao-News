export interface PublishArticleRequest {
  title: string
  summary?: string
  content: string
  cover_image?: string | null
  category: string
  status: 'draft' | 'published'
}
