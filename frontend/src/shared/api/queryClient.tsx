import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export function QueryProvider({ children }: { children: ReactNode }) {
  // useState so the client is stable across StrictMode double-mount.
  const [client] = useState(() => queryClient)
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
