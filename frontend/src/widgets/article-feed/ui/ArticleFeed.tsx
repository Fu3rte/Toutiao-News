import { useState, useRef, useEffect, useCallback, type TouchEvent, type UIEvent } from 'react'
import { ArticleCard } from '@/entities/article/ui/ArticleCard'
import { FEED_CATEGORIES } from '@/entities/article/config/categories'
import { useArticleFeed } from '@/entities/article/queries'
import type { Article } from '@/entities/article/types'
import { CategoryTabs } from './CategoryTabs'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { RefreshCw, Loader2, Inbox } from 'lucide-react'
import { useToast } from '@/shared/ui/toast'
import { cn } from '@/shared/lib/utils'

const REFRESH_PULL_MIN = 60
const INFINITE_SCROLL_PX = 300

/** Variant cycles across the whole list: banner / left-image / text. */
function variantFor(index: number): 'banner' | 'left-image' | 'text' {
  return index % 3 === 0 ? 'banner' : index % 3 === 1 ? 'left-image' : 'text'
}

export function ArticleFeed() {
  const { show } = useToast()

  const [category, setCategory] = useState('')
  // Horizontal scroll container of <CategoryTabs/> — used to scroll the
  // active tab into view. The vertical feed scroll uses `feedRef`.
  const tabsRef = useRef<HTMLDivElement>(null)
  const feedRef = useRef<HTMLDivElement>(null)

  // Track the touch start Y for pull-to-refresh.
  const touchStartY = useRef(0)

  const {
    data,
    isPending,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    error,
    fetchNextPage,
    refetch,
  } = useArticleFeed(category)

  const articles: Article[] = data?.pages.flatMap((p) => p.data) ?? []

  // Surface API errors as toasts (TanStack handles retries/fetching state).
  useEffect(() => {
    if (error) show(error.message)
  }, [error, show])

  // Scroll the active tab into view whenever the category changes.
  useEffect(() => {
    const idx = FEED_CATEGORIES.findIndex((item) => item.value === category)
    const el = tabsRef.current?.children[idx] as HTMLElement | undefined
    el?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [category])

  const handleCategoryChange = (key: string) => {
    setCategory(key)
    // reset to top so the fresh list starts from page 1
    feedRef.current?.scrollTo({ top: 0 })
  }

  // Infinite scroll: fetch the next page when near the bottom.
  const handleScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      const el = e.currentTarget
      const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - INFINITE_SCROLL_PX
      if (nearBottom && hasNextPage && !isFetchingNextPage) void fetchNextPage()
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage],
  )

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartY.current = e.touches[0].clientY
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const dy = e.changedTouches[0].clientY - touchStartY.current
    const atTop = (feedRef.current?.scrollTop ?? 0) <= 0
    if (atTop && dy > REFRESH_PULL_MIN && !isRefetching) void refetch()
  }

  return (
    <div className="flex h-screen flex-col bg-[#f6f8fc]">
      <CategoryTabs active={category} onChange={handleCategoryChange} scrollRef={tabsRef} />

      <div
        ref={feedRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 overflow-y-auto overscroll-contain"
      >
        {/* Pull-to-refresh indicator, pinned to the top while refreshing. */}
        <div
          className={cn(
            'overflow-hidden text-center text-sm text-subtle transition-[height,opacity] duration-200',
            isRefetching ? 'h-9 py-2 opacity-100' : 'h-0 py-0 opacity-0',
          )}
        >
          <RefreshCw className={cn('mr-1 inline h-3.5 w-3.5', isRefetching && 'animate-spin')} />
          刷新中…
        </div>

        {isPending ? (
          <CardSkeleton rows={4} />
        ) : articles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Inbox className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm">暂无内容，看看其他频道吧</p>
          </div>
        ) : (
          <div className="mx-auto max-w-[680px] space-y-3 px-3 py-4 sm:px-5">
            {articles.map((article, i) => (
              <ArticleCard key={article.id} article={article} variant={variantFor(i)} />
            ))}
          </div>
        )}

        {/* Infinite-scroll footer */}
        {isFetchingNextPage && (
          <div className="flex items-center justify-center gap-1.5 py-4 text-sm text-subtle">
            <Loader2 className="h-4 w-4 animate-spin" />
            加载更多…
          </div>
        )}
        {!hasNextPage && !isPending && articles.length > 0 && (
          <div className="py-6 text-center text-xs text-faint">— 已经到底了 —</div>
        )}
      </div>
    </div>
  )
}
