import { useQuery } from '@tanstack/react-query'
import { listCollections } from './api'

export const collectionKeys = {
  all: ['collections'] as const,
  list: (folderId: number | null, pageSize: number) => [...collectionKeys.all, 'list', folderId, pageSize] as const,
}

export function useCollections(folderId: number | null, pageSize = 50) {
  return useQuery({
    queryKey: collectionKeys.list(folderId, pageSize),
    queryFn: () => listCollections({ page_size: pageSize, ...(folderId === null ? {} : { folder_id: folderId }) }),
  })
}
