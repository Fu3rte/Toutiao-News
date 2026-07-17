import { api, ApiError, getAuthToken } from './client'

export { getAuthToken }
import type { components } from './types'

type Article = components['schemas']['Article']
type User = components['schemas']['User']
type CollectFolder = components['schemas']['CollectFolder']
type ArticleStatus = components['schemas']['ArticleStatus']
type TokenPair = components['schemas']['TokenPair']

export { ApiError }
export type { Article, User, CollectFolder }

/* ── auth ── */
export function login(username: string, password: string) {
  return api.post<TokenPair>('/auth/login', { username, password })
}

export function register(username: string, email: string, password: string) {
  return api.post<{ id: number }>('/auth/register', { username, email, password })
}

export function forgotPassword(email: string) {
  return api.post<{ ok: true }>('/auth/password/forgot', { email })
}

export function resetPassword(token: string, newPassword: string) {
  return api.post<{ ok: true }>('/auth/password/reset', { token, new_password: newPassword })
}

/* ── articles ── */
export interface ArticleListParams {
  page?: number
  page_size?: number
  category?: string
  sort?: 'latest' | 'popular' | 'most_liked'
  q?: string
}

export function listArticles(params: ArticleListParams = {}) {
  return api.get<{ data: Article[]; total: number; page: number; page_size: number }>('/news', params as Record<string, string | number | boolean | undefined>)
}

export function getArticle(id: number) {
  return api.get<Article>(`/news/${id}`)
}

export function getArticleStatus(id: number) {
  return api.get<ArticleStatus>(`/news/${id}/status`)
}

export function publishArticle(input: components['schemas']['PublishArticleRequest']) {
  return api.post<Article>('/news', input)
}

/* ── interactions ── */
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

/* ── user ── */
export function getCurrentUser() {
  return api.get<User>('/users')
}

export function updateCurrentUser(patch: components['schemas']['UpdateProfileRequest']) {
  return api.patch<User>('/users', patch)
}

export function listCollections(params: { page?: number; page_size?: number } = {}) {
  return api.get<{ data: Article[]; total: number }>('/users/collections', params as Record<string, string | number | boolean | undefined>)
}

export function listFolders() {
  return api.get<CollectFolder[]>('/users/collections/folders')
}

export function createFolder(name: string) {
  return api.post<CollectFolder>('/users/collections/folders', { name })
}

export function getHistory(params: { page?: number; page_size?: number } = {}) {
  return api.get<{ data: Article[]; total: number }>('/users/history', params as Record<string, string | number | boolean | undefined>)
}

export function clearHistory() {
  return api.del<{ ok: true }>('/users/history')
}

/* ── search ── */
export function searchSuggest(q: string) {
  return api.get<{ suggestions: string[] }>('/search/suggest', { q })
}

export function searchArticles(q: string, params: { page?: number; page_size?: number; category?: string } = {}) {
  return api.get<{ hits: Article[]; total: number; page: number; page_size: number }>('/search/articles', { q, ...params } as Record<string, string | number | boolean | undefined>)
}
