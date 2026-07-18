import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Flame, TrendingUp } from 'lucide-react'
import { ARTICLE_CATEGORIES } from '@/entities/article/config/categories'
import { ArticleCard } from '@/entities/article/ui/ArticleCard'
import { useArticles } from '@/entities/article/queries'
import { useToast } from '@/shared/ui/toast'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { cn } from '@/shared/lib/utils'

/** 热榜 rank badge colours: gold / silver / bronze for 1 / 2 / 3. */
const RANK_BG: Record<number, string> = {
  1: '#FFD700',
  2: '#C0C0C0',
  3: '#CD7F32',
}

/** Tag-pill colour cycle — light tint backgrounds from the design tokens. */
const TAG_TINTS = [
  { bg: 'bg-brand-light', text: 'text-brand' },
  { bg: 'bg-accent', text: 'text-accent-foreground' },
  { bg: 'bg-muted', text: 'text-muted-foreground' },
  { bg: 'bg-secondary', text: 'text-secondary-foreground' },
] as const

/** Topic tags derived from the seeded channels plus a few editorial seeds. */
const TAGS: string[] = [
  ...ARTICLE_CATEGORIES.map((category) => category.label),
  '人工智能',
  '大模型',
  '新能源汽车',
  '奥运会',
  '高考',
  '影评',
]

/** Readable text colour per rank badge (bronze is dark → use white ink). */
function rankTextColor(rank: number): string {
  return rank === 3 ? '#FFFFFF' : '#1E293B'
}

export function DiscoverPage() {
  const navigate = useNavigate()
  const { show } = useToast()

  const { data: hotRes, isLoading: hotLoading, error: hotError } = useArticles({ sort: 'most_liked', page_size: 3 })
  const { data: feedRes, isLoading: feedLoading, error: feedError } = useArticles({ page_size: 10 })

  useEffect(() => {
    if (hotError) show('热榜加载失败')
    if (feedError) show('推荐加载失败')
  }, [feedError, hotError, show])

  const hot = hotRes?.data ?? []
  const feed = feedRes?.data ?? []

  return (
    <div className="min-h-screen bg-background">
      {/* ── Sticky sub-bar (sits directly under the 68px app header) ── */}
      <div className="sticky top-[68px] z-40 flex items-center justify-between border-b border-border bg-surface px-4 py-2.5 backdrop-blur">
        <h1 className="text-title font-semibold text-foreground">发现</h1>
        <button
          onClick={() => navigate('/search')}
          aria-label="搜索"
          className="flex h-8 w-8 items-center justify-center rounded-full text-subtle active:bg-muted"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>

      {/* ── 热榜 (hot-rank) ── */}
      <section className="px-4 pt-4">
        <div className="mb-3 flex items-center gap-1.5 text-subtitle font-semibold text-foreground">
          <TrendingUp className="h-4 w-4 text-brand" />
          <span>热榜</span>
        </div>

        {hotLoading ? (
          <CardSkeleton rows={3} />
        ) : (
          <div className="space-y-2">
            {hot.map((a, i) => {
              const rank = i + 1
              return (
                <button
                  key={a.id}
                  onClick={() => navigate(`/article/${a.id}`)}
                  className="flex w-full items-center gap-3 rounded-[12px] bg-surface p-3 text-left shadow-[0_2px_8px_var(--shadow-color)]"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                    style={{ backgroundColor: RANK_BG[rank] ?? '#E2E8F0', color: rankTextColor(rank) }}
                  >
                    {rank}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-body font-medium text-foreground">
                    {a.title}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-meta text-subtle">
                    <Flame className="h-3.5 w-3.5 text-brand" />
                    {a.like_count}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* ── 话题标签 waterfall ── */}
      <section className="px-4 pt-5">
        <h2 className="mb-3 text-subtitle font-semibold text-foreground">话题标签</h2>
        <div className="grid grid-cols-2 gap-3">
          {TAGS.map((tag, i) => {
            const tint = TAG_TINTS[i % TAG_TINTS.length]
            return (
              <button
                key={tag}
                onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}
                className={cn(
                  'flex min-h-[40px] items-center justify-center rounded-full px-3 py-2 text-sm font-medium active:opacity-70',
                  tint.bg,
                  tint.text,
                )}
              >
                #{tag}
              </button>
            )
          })}
        </div>
      </section>

      {/* ── 瀑布流 feed (1-column vertical list) ── */}
      <section className="px-4 pt-5 pb-4">
        <h2 className="mb-3 text-subtitle font-semibold text-foreground">为你推荐</h2>
        {feedLoading ? (
          <CardSkeleton rows={5} />
        ) : (
          <div className="space-y-3">
            {feed.map((a, i) => (
              <ArticleCard key={a.id} article={a} variant={i % 2 === 0 ? 'left-image' : 'text'} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
