import axios, { type AxiosInstance } from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'https://localhost:8000/api'

/** Thrown when a backend response carries `code !== 0`. */
export class ApiError extends Error {
  code: number
  constructor(code: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/* ── 30s in-memory GET cache ── */
const cache = new Map<string, { value: unknown; exp: number }>()
const CACHE_TTL = 30_000

function cacheGet<T>(key: string): T | null {
  const hit = cache.get(key)
  if (hit && hit.exp > Date.now()) return hit.value as T
  if (hit) cache.delete(key)
  return null
}

function cacheSet(key: string, value: unknown, ttl = CACHE_TTL) {
  cache.set(key, { value, exp: Date.now() + ttl })
}

/* ── token helpers (fixed key: localStorage.auth_tokens) ── */
function readToken(): string | null {
  try {
    const raw = localStorage.getItem('auth_tokens')
    if (!raw) return null
    const parsed = JSON.parse(raw) as { access_token?: string }
    return parsed.access_token ?? null
  } catch {
    return null
  }
}

export function getAuthToken(): string | null {
  return readToken()
}

export interface RequestOptions {
  cache?: boolean
  ttl?: number
  signal?: AbortSignal
}

/* ── axios instance ── */
const http: AxiosInstance = axios.create({ baseURL: API_URL })

// Attach the JWT to every request.
http.interceptors.request.use((config) => {
  const token = readToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

// Unwrap the {code,data,message} envelope; reject on code !== 0.
http.interceptors.response.use(
  (response) => {
    const payload = response.data as { code: number; data: unknown; message: string }
    if (payload && typeof payload.code === 'number' && payload.code !== 0) {
      throw new ApiError(payload.code, payload.message || response.statusText)
    }
    // Replace response.data with the unwrapped `data` so callers see it directly.
    response.data = payload.data
    return response
  },
  (error) => {
    // Map an envelope-shaped error response into an ApiError too.
    const data = error?.response?.data
    if (data && typeof data.code === 'number' && data.code !== 0) {
      return Promise.reject(new ApiError(data.code, data.message || error.message))
    }
    return Promise.reject(error)
  },
)

function qs(params?: Record<string, string | number | boolean | undefined>): string {
  if (!params) return ''
  const parts = Object.entries(params).filter(([, v]) => v !== undefined)
  if (parts.length === 0) return ''
  return '?' + parts.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&')
}

/** Drop cached GETs whose key matches a path prefix (call after mutations). */
function invalidate(prefix: string) {
  for (const key of cache.keys()) {
    // key is "GET:http://.../path..." — strip host, compare path tail
    const m = key.match(/^GET:.+(\/api.+)$/)
    const path = m?.[1].replace(/^\/api/, '')
    if (path?.startsWith(prefix)) cache.delete(key)
  }
}

/** Wraps axios with optional GET caching. Returns unwrapped `data`. */
async function request<T>(method: string, path: string, body?: unknown, opts: RequestOptions = {}): Promise<T> {
  const cacheKey = `${method}:${API_URL}${path}`

  if (method === 'GET' && opts.cache !== false) {
    const hit = cacheGet<T>(cacheKey)
    if (hit) return hit
  }

  const res = await http.request<T>({ method, url: path, data: body, signal: opts.signal })

  if (method === 'GET' && opts.cache !== false) cacheSet(cacheKey, res.data, opts.ttl)
  return res.data
}

export const api = {
  get<T>(path: string, params?: Record<string, string | number | boolean | undefined>, opts?: RequestOptions) {
    return request<T>('GET', `${path}${qs(params)}`, undefined, opts)
  },
  post<T>(path: string, body?: unknown) {
    invalidate(path)
    return request<T>('POST', path, body)
  },
  patch<T>(path: string, body?: unknown) {
    invalidate(path)
    return request<T>('PATCH', path, body)
  },
  del<T>(path: string) {
    invalidate(path)
    return request<T>('DELETE', path)
  },
}
