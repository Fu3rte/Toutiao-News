import { useQuery } from '@tanstack/react-query'
import { listFolders } from './api'

export const collectFolderKeys = {
  all: ['collect-folders'] as const,
}

export function useFolders() {
  return useQuery({
    queryKey: collectFolderKeys.all,
    queryFn: () => listFolders(),
  })
}
