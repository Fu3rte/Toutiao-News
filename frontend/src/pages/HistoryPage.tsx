import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { clearHistory, getHistory } from '@/features/history'
import type { Article } from '@/entities/article'
import { useAuth } from '@/app/providers/AuthContext'
import { useToast } from '@/app/providers/ToastContext'
import { NewsCard } from '@/shared/components/NewsCard'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { dayGroup } from '@/shared/lib/time'

export function HistoryPage() {
  const { isAuthed, loading } = useAuth()
  const navigate = useNavigate()
  const { show } = useToast()

  useEffect(() => {
    if (!loading && !isAuthed) navigate('/login')
  }, [loading, isAuthed, navigate])

  const [articles, setArticles] = useState<Article[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await getHistory()
        if (active) setArticles(res.data)
      } catch {
        if (active) {
          setArticles([])
          show('浏览历史加载失败')
        }
      } finally {
        if (active) setLoadingData(false)
      }
    })()
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleClear() {
    if (!window.confirm('确定清空全部浏览历史？')) return
    try {
      await clearHistory()
      setArticles([])
    } catch {
      show('清空失败，请重试')
    }
  }

  // Group preserving order: walk the list, emit a header whenever the dayGroup key changes.
  const groups: { key: string; items: Article[] }[] = []
  for (const a of articles) {
    const key = dayGroup(a.published_at)
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.items.push(a)
    else groups.push({ key, items: [a] })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* sticky top bar under the 68px app header */}
      <div className="sticky top-[68px] z-30 flex h-12 items-center justify-between bg-background px-4">
        <h1 className="text-title font-semibold text-foreground">浏览历史</h1>
        <button onClick={handleClear} className="flex items-center gap-1 text-sm text-brand">
          <Trash2 className="h-4 w-4" />
          清空
        </button>
      </div>

      {loadingData ? (
        <CardSkeleton />
      ) : articles.length === 0 ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground">暂无浏览记录</div>
      ) : (
        <div className="pb-6">
          {groups.map((g) => (
            <section key={g.key}>
              <div className="sticky top-[116px] z-20 bg-background px-4 py-2">
                <span className="text-xs text-subtle">{g.key}</span>
              </div>
              <div className="space-y-3 px-4">
                {g.items.map((a, i) => (
                  <NewsCard key={a.id} article={a} variant={i % 2 === 0 ? 'left-image' : 'text'} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
