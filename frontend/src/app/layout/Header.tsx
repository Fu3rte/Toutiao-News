import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/model/auth'

/** Fixed top bar — brand blue, logo + name left, search + avatar right. */
export function Header() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-50 bg-brand text-brand-foreground shadow-md backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-[430px] items-center justify-between px-4 pt-[28px]">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2"
          aria-label="首页"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-foreground font-serif text-lg font-bold text-brand">
            T
          </span>
          <span className="text-logo font-semibold">头条新闻</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/search')}
            className="flex h-8 w-8 items-center justify-center rounded-full"
            aria-label="搜索"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            onClick={() => navigate(user ? '/profile' : '/login')}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-foreground/20 text-xs font-semibold"
            aria-label="我的"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />
            ) : (
              '我'
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
