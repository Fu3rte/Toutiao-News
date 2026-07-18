import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import { router } from './router'
import { useAuthStore } from '@/features/auth/model/auth'
import { QueryProvider } from '@/shared/api/queryClient'
import { ToastProvider } from '@/shared/ui/toast'

// Resolve the current user once on boot if a token is present.
useAuthStore.getState().hydrate()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryProvider>
  </StrictMode>,
)
