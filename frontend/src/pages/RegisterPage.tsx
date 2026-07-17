import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { register } from '@/features/auth'
import { ApiError } from '@/shared/api'
import { useToast } from '@/app/providers/ToastContext'
import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'

const inputClass =
  'w-full h-11 rounded-[10px] border border-border bg-surface px-3 text-base outline-none focus:ring-2 focus:ring-brand-light focus:border-brand transition'

export function RegisterPage() {
  const navigate = useNavigate()
  const { show } = useToast()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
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
    if (!email.trim()) {
      setError('请输入邮箱')
      return
    }
    if (password.length < 6) {
      setError('密码不能低于 6 位')
      return
    }
    if (password !== confirm) {
      setError('两次输入的密码不一致')
      show('两次输入的密码不一致')
      return
    }
    setSubmitting(true)
    try {
      await register(username.trim(), email.trim(), password)
      show('注册成功')
      navigate('/login')
    } catch (err) {
      show(err instanceof ApiError ? err.message : '注册失败，请稍后重试')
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
            <h1 className="text-xl font-semibold text-foreground">创建账号</h1>
            <p className="mt-1 text-sm text-muted-foreground">注册头条新闻，开启阅读之旅</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="reg-username">
                用户名
              </label>
              <input
                id="reg-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputClass}
                placeholder="请输入用户名"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="reg-email">
                邮箱
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="请输入邮箱"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="reg-password">
                密码
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(inputClass, 'pr-11')}
                  placeholder="不低于 6 位"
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
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="reg-confirm">
                确认密码
              </label>
              <input
                id="reg-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
                placeholder="请再次输入密码"
              />
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <Button type="submit" disabled={submitting} className="w-full h-11 rounded-[10px] text-base">
              {submitting ? '注册中…' : '注册'}
            </Button>
          </form>

          <div className="mt-4 flex justify-center text-sm">
            <button
              onClick={() => navigate('/login')}
              className="text-muted-foreground hover:text-brand"
            >
              已有账号？去登录
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
