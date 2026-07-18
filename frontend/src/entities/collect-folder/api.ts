import { api } from '@/shared/api/client'
import type { CollectFolder } from './types'

export function listFolders() {
  return api.get<CollectFolder[]>('/users/collections/folders')
}
