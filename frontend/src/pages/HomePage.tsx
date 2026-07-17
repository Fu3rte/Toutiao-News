import { useState, useEffect, useRef, useCallback } from 'react'
import type { TouchEvent, UIEvent } from 'react'
import { listArticles, type Article } from '@/entities/article'
import { NewsCard } from '@/shared/components/NewsCard'
import { CategoryTabs, CATEGORIES } from '@/app/layout/CategoryTabs'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { RefreshCw, Loader2, Inbox } from 'lucide-react'
import { useToast } from '@/app/providers/ToastContext'
import { cn } from '@/shared/lib/utils'

const PAGE_SIZE = 10
const REFRESH_PULL_MIN = 60
const INFINITE_SCROLL_PX = 300

type Mode = 'replace' | 'append'

/** Variant cycles across the whole list: banner / left-image / text. */
function variantFor(index: number): 'banner' | 'left-image' | 'text' {
  return index % 3 === 0 ? 'banner' : index % 3 === 1 ? 'left-image' : 'text'
}

export function HomePage() {
  const { show } = useToast()

  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [data, setData] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  // Horizontal scroll container of <CategoryTabs/> — used to scroll the
  // active tab into view. The vertical feed scroll uses `feedRef`.
  const tabsRef = useRef<HTMLDivElement>(null)
  const feedRef = useRef<HTMLDivElement>(null)

  // Track the touch start Y for pull-to-refresh.
  const touchStartY = useRef(0)

  const fetchArticles = useCallback(
    async (p: number, mode: Mode) => {
      if (mode === 'append') setLoadingMore(true)
      try {
        const res = await listArticles({
          page: p,
          page_size: PAGE_SIZE,
          ...(category ? { category } : {}),
        })
        setTotal(res.total)
        setPage(res.page)
        setData((prev) => (mode === 'replace' ? res.data : [...prev, ...res.data]))
      } catch (e) {
        show(e instanceof Error ? e.message : '加载失败，请稍后重试')
      } finally {
        setLoading(false)
        setRefreshing(false)
        setLoadingMore(false)
      }
    },
    [category, show],
  )

  // Initial load + refetch when the category changes (reset to page 1).
  useEffect(() => {
    void fetchArticles(1, 'replace')
  }, [fetchArticles])

  // Scroll the active tab into view whenever the category changes.
  useEffect(() => {
    const idx = CATEGORIES.findIndex((c) => c.key === category)
    const el = tabsRef.current?.children[idx] as HTMLElement | undefined
    el?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [category])

  const handleCategoryChange = (key: string) => {
    setCategory(key)
    // reset to top so the fresh list starts from page 1
    feedRef.current?.scrollTo({ top: 0 })
  }

  // Infinite scroll: fetch the next page when near the bottom.
  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - INFINITE_SCROLL_PX
    if (nearBottom && !loadingMore && data.length < total) {
      void fetchArticles(page + 1, 'append')
    }
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartY.current = e.touches[0].clientY
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const dy = e.changedTouches[0].clientY - touchStartY.current
    const atTop = (feedRef.current?.scrollTop ?? 0) <= 0
    if (atTop && dy > REFRESH_PULL_MIN && !refreshing) {
      setRefreshing(true)
      void fetchArticles(1, 'replace')
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <CategoryTabs active={category} onChange={handleCategoryChange} scrollRef={tabsRef} />

      <div
        ref={feedRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 overflow-y-auto"
      >
        {/* Pull-to-refresh indicator, pinned to the top while refreshing. */}
        <div
          className={cn(
            'overflow-hidden text-center text-sm text-subtle transition-[height,opacity] duration-200',
            refreshing ? 'h-9 py-2 opacity-100' : 'h-0 py-0 opacity-0',
          )}
        >
          <RefreshCw className={cn('mr-1 inline h-3.5 w-3.5', refreshing && 'animate-spin')} />
          刷新中…
        </div>

        {loading ? (
          <CardSkeleton rows={4} />
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Inbox className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm">暂无内容，看看其他频道吧</p>
          </div>
        ) : (
          <div className="space-y-3 px-3 py-3">
            {data.map((article, i) => (
              <NewsCard key={article.id} article={article} variant={variantFor(i)} />
            ))}
          </div>
        )}

        {/* Infinite-scroll footer */}
        {loadingMore && (
          <div className="flex items-center justify-center gap-1.5 py-4 text-sm text-subtle">
            <Loader2 className="h-4 w-4 animate-spin" />
            加载更多…
          </div>
        )}
        {!loading && !loadingMore && data.length >= total && data.length > 0 && (
          <div className="py-6 text-center text-xs text-faint">— 已经到底了 —</div>
        )}
      </div>
    </div>
  )
}
