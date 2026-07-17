import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { forgotPassword } from '@/features/auth'
import { ApiError } from '@/shared/api'
import { useToast } from '@/app/providers/ToastContext'
import { Button } from '@/shared/ui/button'

const inputClass =
  'w-full h-11 rounded-[10px] border border-border bg-surface px-3 text-base outline-none focus:ring-2 focus:ring-brand-light focus:border-brand transition'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { show } = useToast()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('请输入注册邮箱')
      return
    }
    setSubmitting(true)
    try {
      await forgotPassword(email.trim())
      show('重置邮件已发送，请查收')
    } catch (err) {
      show(err instanceof ApiError ? err.message : '发送失败，请稍后重试')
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
            <h1 className="text-xl font-semibold text-foreground">找回密码</h1>
            <p className="mt-1 text-sm text-muted-foreground">输入注册邮箱，我们将发送重置链接</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="forgot-email">
                邮箱
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="请输入注册邮箱"
              />
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <Button type="submit" disabled={submitting} className="w-full h-11 rounded-[10px] text-base">
              {submitting ? '发送中…' : '发送重置链接'}
            </Button>
          </form>

          <div className="mt-4 flex justify-center text-sm">
            <button
              onClick={() => navigate('/login')}
              className="text-muted-foreground hover:text-brand"
            >
              返回登录
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
