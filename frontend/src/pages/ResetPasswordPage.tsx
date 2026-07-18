import { useState, type FormEvent } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useResetPassword } from '@/features/auth/queries'
import { useToast } from '@/shared/ui/toast'
import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'

const inputClass =
  'w-full h-11 rounded-[10px] border border-border bg-surface px-3 text-base outline-none focus:ring-2 focus:ring-brand-light focus:border-brand transition'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const token = new URLSearchParams(search).get('token')
  const { show } = useToast()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const resetPassword = useResetPassword()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!token) {
      setError('链接无效，请重新申请')
      return
    }
    if (password.length < 6) {
      setError('请设置不低于 6 位的新密码')
      return
    }
    if (password !== confirm) {
      setError('两次输入的密码不一致')
      return
    }
    resetPassword.mutate(
      { token, newPassword: password },
      {
        onSuccess: () => {
          show('密码已重置')
          navigate('/login')
        },
        onError: (e) => {
          const msg = e instanceof Error ? e.message : '重置失败，请稍后重试'
          show(msg)
        },
      },
    )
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
            <h1 className="text-xl font-semibold text-foreground">重置密码</h1>
            <p className="mt-1 text-sm text-muted-foreground">请设置不低于 6 位的新密码</p>
          </div>

          {!token && (
            <p className="mb-4 rounded-[10px] bg-surface px-4 py-3 text-sm text-destructive">
              链接无效，请重新申请
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-sm font-medium mb-1 block" htmlFor="reset-password">
                新密码
              </label>
              <div className="relative">
                <input
                  id="reset-password"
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
              <label className="text-sm font-medium mb-1 block" htmlFor="reset-confirm">
                确认密码
              </label>
              <input
                id="reset-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
                placeholder="请再次输入新密码"
              />
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <Button
              type="submit"
              disabled={resetPassword.isPending || !token}
              className="w-full h-11 rounded-[10px] text-base"
            >
              {resetPassword.isPending ? '提交中…' : '重置密码'}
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
