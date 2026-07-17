import { api } from '@/shared/api'

export function likeArticle(id: number) {
  return api.post<{ ok: true }>(`/news/${id}/like`)
}

export function unlikeArticle(id: number) {
  return api.del<{ ok: true }>(`/news/${id}/like`)
}

export function collectArticle(id: number, folderId?: number) {
  return api.post<{ ok: true }>(`/news/${id}/collect`, folderId ? { folder_id: folderId } : {})
}

export function uncollectArticle(id: number) {
  return api.del<{ ok: true }>(`/news/${id}/collect`)
}
