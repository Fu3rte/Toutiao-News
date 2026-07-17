const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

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

export function clearApiCache() {
  cache.clear()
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

/** Wraps fetch with the envelope, auth header, and optional GET caching. */
async function request<T>(method: string, path: string, body?: unknown, opts: RequestOptions = {}): Promise<T> {
  const url = `${API_URL}${path}`
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = readToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const init: RequestInit = { method, headers, signal: opts.signal }
  if (body !== undefined) init.body = JSON.stringify(body)

  const cacheKey = `${method}:${url}`
  if (method === 'GET' && opts.cache !== false) {
    const hit = cacheGet<T>(cacheKey)
    if (hit) return hit
  }

  const res = await fetch(url, init)
  // Envelope is always JSON (SuccessEnvelope / ErrorEnvelope)
  const json = (await res.json()) as { code: number; data: T; message: string }

  if (json.code !== 0) {
    throw new ApiError(json.code, json.message || res.statusText)
  }

  if (method === 'GET' && opts.cache !== false) cacheSet(cacheKey, json.data, opts.ttl)
  return json.data
}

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
    if (m && m[1].startsWith(prefix)) cache.delete(key)
  }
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
