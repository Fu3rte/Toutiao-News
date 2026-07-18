import { api } from '@/shared/api/client'
import type { HistoryParams, HistoryResult } from './types'

export function getHistory(params: HistoryParams = {}) {
  return api.get<HistoryResult>(
    '/users/history',
    params as Record<string, string | number | boolean | undefined>,
  )
}

export function clearHistory() {
  return api.del<{ ok: true }>('/users/history')
}
