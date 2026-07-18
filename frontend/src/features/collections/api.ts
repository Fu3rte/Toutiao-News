import { api } from '@/shared/api/client'
import type { CollectionParams, CollectionResult } from './types'

export function listCollections(params: CollectionParams = {}) {
  return api.get<CollectionResult>(
    '/users/collections',
    params as Record<string, string | number | boolean | undefined>,
  )
}
