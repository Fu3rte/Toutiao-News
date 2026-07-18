import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from './layout/Layout'
import { HomePage } from '../pages/HomePage'
import { SearchPage } from '../pages/SearchPage'
import { ArticleDetailPage } from '../pages/ArticleDetailPage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage'
import { ResetPasswordPage } from '../pages/ResetPasswordPage'
import { CollectionsPage } from '../pages/CollectionsPage'
import { HistoryPage } from '../pages/HistoryPage'
import { ProfilePage } from '../pages/ProfilePage'
import { PublishPage } from '../pages/PublishPage'
import { DiscoverPage } from '../pages/DiscoverPage'
import { RequireAuth } from './guards/RequireAuth'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/discover', element: <DiscoverPage /> },
      { path: '/collections', element: <RequireAuth><CollectionsPage /></RequireAuth> },
      { path: '/profile', element: <RequireAuth><ProfilePage /></RequireAuth> },
      { path: '/history', element: <RequireAuth><HistoryPage /></RequireAuth> },
      { path: '/profile/edit', element: <Navigate to="/profile" replace /> },
    ],
  },
  { path: '/search', element: <SearchPage /> },
  { path: '/article/:id', element: <ArticleDetailPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/publish', element: <RequireAuth><PublishPage /></RequireAuth> },
])
