import { useNavigate } from 'react-router-dom'
import type { Article } from '../types'
import { timeAgo } from '@/shared/lib/time'

type Variant = 'text' | 'left-image' | 'banner' | 'triple'

/**
 * News card with the 4 variants from design doc §3.3.
 * Variant is auto-picked from cover_image when not forced.
 */
export function ArticleCard({
  article,
  variant,
  onTap,
}: {
  article: Article
  variant?: Variant
  onTap?: () => void
}) {
  const navigate = useNavigate()
  const open = onTap ?? (() => navigate(`/article/${article.id}`))

  const v = variant ?? (article.cover_image ? 'left-image' : 'text')

  const title = (
    <h3
      className={`font-semibold leading-snug text-foreground ${v === 'banner' ? 'line-clamp-2' : 'line-clamp-2'}`}
      style={{ fontSize: v === 'banner' || v === 'left-image' ? undefined : undefined }}
    >
      {article.title}
    </h3>
  )

  const meta = (
    <div className="mt-1 flex items-center gap-1 text-meta text-subtle">
      <span>头条新闻</span>
      <span>·</span>
      <span>{article.collect_count}条评论</span>
      <span>·</span>
      <span>{timeAgo(article.published_at)}</span>
    </div>
  )

  if (v === 'text') {
    return (
      <button onClick={open} className="article-card block w-full rounded-[14px] bg-surface p-4 text-left shadow-[0_2px_10px_var(--shadow-color)]">
        {title}
        {meta}
      </button>
    )
  }

  if (v === 'banner') {
    return (
      <button onClick={open} className="article-card block w-full overflow-hidden rounded-[14px] bg-surface text-left shadow-[0_2px_10px_var(--shadow-color)]">
        <img src={article.cover_image ?? ''} alt="" width={640} height={360} loading="lazy" decoding="async" className="h-44 w-full object-cover" />
        <div className="p-4">
          {title}
          {meta}
        </div>
      </button>
    )
  }

  if (v === 'triple') {
    const imgs = [article.cover_image, article.cover_image, article.cover_image].filter(Boolean) as string[]
    return (
      <button onClick={open} className="article-card block w-full rounded-[14px] bg-surface p-4 text-left shadow-[0_2px_10px_var(--shadow-color)]">
        {title}
        <div className="mt-2 flex gap-2">
          {imgs.map((src, i) => (
            <img key={i} src={src} alt="" width={160} height={80} loading="lazy" decoding="async" className="h-20 flex-1 rounded-lg object-cover" />
          ))}
        </div>
        {meta}
      </button>
    )
  }

  // left-image (default when cover present)
  return (
    <button onClick={open} className="article-card flex w-full gap-3 rounded-[14px] bg-surface p-4 text-left shadow-[0_2px_10px_var(--shadow-color)]">
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        {title}
        {meta}
      </div>
      <img src={article.cover_image ?? ''} alt="" width={112} height={84} loading="lazy" decoding="async" className="h-[84px] w-28 shrink-0 rounded-lg object-cover" />
    </button>
  )
}
