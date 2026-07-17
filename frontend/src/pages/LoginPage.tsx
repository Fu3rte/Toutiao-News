import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { login } from '@/features/auth'
import { ApiError } from '@/shared/api'
import { useAuth } from '@/app/providers/AuthContext'
import { useToast } from '@/app/providers/ToastContext'
import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'

const inputClass =
  'w-full h-11 rounded-[10px] border border-border bg-surface px-3 text-base outline-none focus:ring-2 focus:ring-brand-light focus:border-brand transition'

export function LoginPage() {
  const navigate = useNavigate()
  const { setToken } = useAuth()
  const { show } = useToast()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!username.trim()) {
      setError('请输入用户名')
      return
    }
    if (!password) {
      setError('请输入密码')
      return
    }
    setSubmitting(true)
    try {
      const data = await login(username.trim(), password)
      // data is a TokenPair { access_token, refresh_token } — setToken persists it.
      setToken(data)
      navigate('/')
    } catch (err) {
      show(err instanceof ApiError ? err.message : '登录失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 flex h-14 items-center px-3">
        <button
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-foreground"
          aria-label="返回"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      </header>

      <div className="flex flex-1 flex-col items-center px-6 pb-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center pt-2">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-[16px] bg-brand text-2xl font-bold text-brand-foreground">
              头
            </div>
            <h1 className="text-xl font-semibold text-foreground">登录头条新闻</h1>
            <p className="mt-1 text-sm text-muted-foreground">欢迎回来，登录继续阅读</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="login-username">
                用户名
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputClass}
                placeholder="请输入用户名"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="login-password">
                密码
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(inputClass, 'pr-11')}
                  placeholder="请输入密码"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-muted-foreground"
                  aria-label={showPwd ? '隐藏密码' : '显示密码'}
                >
                  {showPwd ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <Button type="submit" disabled={submitting} className="w-full h-11 rounded-[10px] text-base">
              {submitting ? '登录中…' : '登录'}
            </Button>
          </form>

          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              onClick={() => navigate('/forgot-password')}
              className="text-muted-foreground hover:text-brand"
            >
              忘记密码？
            </button>
            <button
              onClick={() => navigate('/register')}
              className="text-muted-foreground hover:text-brand"
            >
              没有账号？去注册
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
