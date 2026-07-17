import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { updateCurrentUser, ApiError } from '@/api'
import type { User } from '@/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  ChevronRight,
  FileText,
  Settings,
  Moon,
  LogOut,
} from 'lucide-react'

/** Profile card — avatar, nickname, bio + edit entry. */
function ProfileCard({
  user,
  onEdit,
}: {
  user: User
  onEdit: () => void
}) {
  const initial = user.username.charAt(0).toUpperCase()
  const joined = new Date(user.created_at).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
  })

  return (
    <div className="bg-surface rounded-[12px] p-4 shadow-[0_2px_8px_var(--shadow-color)]">
      <div className="flex items-center gap-4">
        <div className="shrink-0">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.username}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-2xl font-semibold text-brand-foreground">
              {initial}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-semibold text-foreground">
            {user.username}
          </div>
          <div className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
            {user.bio || '这个人很懒，还没有写简介~'}
          </div>
        </div>
      </div>

      {/* Stats — User schema carries no counters yet, show placeholders. */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {(['获赞', '收藏', '关注'] as const).map((label) => (
          <div key={label} className="py-1">
            <div className="text-lg font-semibold text-foreground">—</div>
            <div className="text-xs text-faint">{label}</div>
          </div>
        ))}
      </div>
      <div className="mt-1 text-center text-xs text-faint">
        详细数据统计即将上线
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>加入于 {joined}</span>
      </div>

      <button
        type="button"
        onClick={onEdit}
        className="mt-4 w-full rounded-full bg-brand-light py-2 text-sm font-medium text-brand"
      >
        编辑资料
      </button>
    </div>
  )
}

/** Inline edit section: bio textarea + save (avatar upload TBD). */
function EditSection({
  user,
  onDone,
}: {
  user: User
  onDone: () => void
}) {
  const { refreshUser } = useAuth()
  const { show } = useToast()
  const [bio, setBio] = useState(user.bio ?? '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await updateCurrentUser({ bio: bio || null })
      await refreshUser()
      onDone()
      show('已保存')
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : '保存失败，请稍后重试'
      show(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-surface rounded-[12px] p-4 shadow-[0_2px_8px_var(--shadow-color)]">
      <div className="text-base font-semibold text-foreground">编辑资料</div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">头像</span>
          <span className="text-xs text-faint">即将上线</span>
        </div>
        <div className="flex items-center gap-3">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.username}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-semibold text-brand-foreground">
              {user.username.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-xs text-muted-foreground">
            头像上传功能开发中，敬请期待
          </span>
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="bio-field"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          简介
        </label>
        <textarea
          id="bio-field"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          maxLength={200}
          placeholder="介绍一下你自己"
          className="w-full resize-none rounded-[12px] border border-border bg-muted p-3 text-sm text-foreground outline-none transition-colors focus:border-brand"
        />
        <div className="mt-1 text-right text-xs text-faint">
          {bio.length}/200
        </div>
      </div>

      <div className="mt-4 flex gap-3">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={onDone}
          disabled={saving}
        >
          取消
        </Button>
        <Button className="flex-1" onClick={handleSave} disabled={saving}>
          {saving ? '保存中…' : '保存'}
        </Button>
      </div>
    </div>
  )
}

function EntryRow({
  icon: Icon,
  label,
  onClick,
  last,
}: {
  icon: typeof FileText
  label: string
  onClick?: () => void
  last?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 bg-surface px-4 py-3.5 text-left transition-colors active:bg-muted',
        !last && 'border-b border-border',
      )}
    >
      <Icon className="h-5 w-5 text-muted-foreground" />
      <span className="flex-1 text-sm text-foreground">{label}</span>
      <ChevronRight className="h-5 w-5 text-faint" />
    </button>
  )
}

export function ProfilePage() {
  const { user, isAuthed, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    if (!loading && !isAuthed) navigate('/login')
  }, [isAuthed, loading, navigate])

  // Visual-only dark mode toggle — flips the `dark` class on <html>.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-brand" />
      </div>
    )
  }
  if (!user) return null

  return (
    <div className="min-h-screen bg-muted pb-6">
      <div className="space-y-3 p-3">
        {editing ? (
          <EditSection user={user} onDone={() => setEditing(false)} />
        ) : (
          <ProfileCard user={user} onEdit={() => setEditing(true)} />
        )}

        {/* Entries list */}
        <div className="overflow-hidden rounded-[12px] bg-surface shadow-[0_2px_8px_var(--shadow-color)]">
          <EntryRow icon={FileText} label="我的文章" />
          <EntryRow
            icon={Settings}
            label="浏览历史"
            onClick={() => navigate('/history')}
          />
          <EntryRow icon={Settings} label="账号设置" />
          <div className="flex items-center gap-3 bg-surface px-4 py-3.5">
            <Moon className="h-5 w-5 text-muted-foreground" />
            <span className="flex-1 text-sm text-foreground">夜间模式</span>
            <button
              type="button"
              role="switch"
              aria-checked={dark}
              onClick={() => setDark((d) => !d)}
              className={cn(
                'relative h-6 w-11 rounded-full border border-border transition-colors',
                dark ? 'bg-brand' : 'bg-muted',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow-[0_2px_8px_var(--shadow-color)] transition-transform',
                  dark ? 'translate-x-5' : 'translate-x-0.5',
                )}
              />
            </button>
          </div>
        </div>

        {/* Sign out */}
        <Button
          variant="ghost"
          className="mt-2 flex w-full items-center justify-center gap-2 text-foreground"
          onClick={() => {
            signOut()
            navigate('/login')
          }}
        >
          <LogOut className="h-5 w-5" />
          退出登录
        </Button>
      </div>
    </div>
  )
}
