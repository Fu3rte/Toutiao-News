import { useEffect } from 'react'
import { Trash2 } from 'lucide-react'
import { useHistory, useClearHistory } from '@/features/history/queries'
import { ArticleCard } from '@/entities/article/ui/ArticleCard'
import type { Article } from '@/entities/article/types'
import { useToast } from '@/shared/ui/toast'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { dayGroup } from '@/shared/lib/time'

export function HistoryPage() {
  const { show } = useToast()

  const { data, isLoading, isError } = useHistory()
  const clearHistory = useClearHistory()

  const articles = data?.data ?? []

  useEffect(() => {
    if (isError) show('浏览历史加载失败')
  }, [isError, show])

  function handleClear() {
    if (!window.confirm('确定清空全部浏览历史？')) return
    clearHistory.mutate()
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

      {isLoading ? (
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
                  <ArticleCard key={a.id} article={a} variant={i % 2 === 0 ? 'left-image' : 'text'} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
