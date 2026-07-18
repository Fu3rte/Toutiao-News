import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getHistory, clearHistory } from './api'

export const historyKeys = {
  all: ['history'] as const,
}

export function useHistory() {
  return useQuery({
    queryKey: historyKeys.all,
    queryFn: () => getHistory(),
  })
}

export function useClearHistory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => clearHistory(),
    onSuccess: () => {
      qc.setQueryData(historyKeys.all, { data: [], total: 0 })
    },
  })
}
