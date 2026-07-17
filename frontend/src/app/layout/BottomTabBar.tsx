import { Home, Compass, Bookmark, User } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

const TABS = [
  { key: '/', label: '首页', icon: Home },
  { key: '/discover', label: '发现', icon: Compass },
  { key: '/collections', label: '收藏', icon: Bookmark },
  { key: '/profile', label: '我的', icon: User },
] as const

/** iOS-style capsule tab bar fixed above the bottom safe area. */
export function BottomTabBar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="fixed bottom-2 left-[50%] z-50 w-full max-w-[430px] -translate-x-1/2 px-4">
      <div className="mx-auto flex h-[52px] items-center justify-around rounded-full bg-surface/80 px-2 shadow-lg backdrop-blur-md">
        {TABS.map(({ key, label, icon: Icon }) => {
          const selected = pathname === key
          return (
            <button
              key={key}
              onClick={() => navigate(key)}
              className={`flex items-center gap-1 rounded-full px-3 py-1 transition ${
                selected ? 'bg-brand-light text-brand' : 'text-subtle'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px]">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
