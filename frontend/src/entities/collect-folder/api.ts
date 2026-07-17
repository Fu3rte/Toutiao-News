import { api } from '@/shared/api'
import type { CollectFolder } from './types'

export function listFolders() {
  return api.get<CollectFolder[]>('/users/collections/folders')
}
