import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Heart, Bookmark, MessageCircle, Share2, ArrowLeft } from 'lucide-react'
import { getArticle, getArticleStatus, listArticles, type Article } from '@/entities/article'
import { likeArticle, unlikeArticle, collectArticle, uncollectArticle } from '@/features/article-interactions'
import { useToast } from '@/app/providers/ToastContext'
import { useAuth } from '@/app/providers/AuthContext'
import { timeAgo } from '@/shared/lib/time'
import { NewsCard } from '@/shared/components/NewsCard'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { cn } from '@/shared/lib/utils'

/* ── markdown element styling (§3.3) ── */
const mdComponents: Components = {
  p: ({ node: _node, ...props }) => <p className="mb-4 leading-7 text-foreground" {...props} />,
  h2: ({ node: _node, ...props }) => <h2 className="mt-6 mb-2 text-lg font-semibold" {...props} />,
  img: ({ node: _node, ...props }) => <img className="w-full rounded-[12px]" {...props} />,
  a: ({ node: _node, ...props }) => <a className="text-brand" {...props} />,
  ul: ({ node: _node, ...props }) => <ul className="list-disc pl-5" {...props} />,
  blockquote: ({ node: _node, ...props }) => (
    <blockquote className="border-l-4 border-brand pl-3 text-muted-foreground" {...props} />
  ),
}

export function ArticleDetailPage() {
  const { id: idParam } = useParams<{ id: string }>()
  const id = Number(idParam)
  const navigate = useNavigate()
  const { show } = useToast()
  const { isAuthed } = useAuth()

  const [article, setArticle] = useState<Article | null>(null)
  const [liked, setLiked] = useState(false)
  const [collected, setCollected] = useState(false)
  const [related, setRelated] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    if (!idParam || Number.isNaN(id)) {
      setFailed(true)
      setLoading(false)
      return
    }
    ;(async () => {
      try {
        const [art, status] = await Promise.all([
          getArticle(id),
          getArticleStatus(id).catch(() => ({ liked: false, collected: false })),
        ])
        if (!active) return
        setArticle(art)
        setLiked(status.liked)
        setCollected(status.collected)
        const rel = await listArticles({ page_size: 6 })
        if (active) setRelated(rel.data.filter((a) => a.id !== art.id).slice(0, 6))
      } catch {
        if (active) {
          setFailed(true)
          show('文章加载失败')
        }
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id, idParam])

  async function requireAuth(): Promise<boolean> {
    if (!isAuthed) {
      navigate('/login')
      return false
    }
    return true
  }

  async function toggleLike() {
    if (!(await requireAuth()) || !article) return
    const prev = liked
    setLiked(!prev)
    try {
      if (prev) await unlikeArticle(article.id)
      else await likeArticle(article.id)
    } catch {
      setLiked(prev)
      show('点赞失败，请重试')
    }
  }

  async function toggleCollect() {
    if (!(await requireAuth()) || !article) return
    const prev = collected
    setCollected(!prev)
    try {
      if (prev) await uncollectArticle(article.id)
      else await collectArticle(article.id)
    } catch {
      setCollected(prev)
      show('收藏失败，请重试')
    }
  }

  function onComment() {
    show('评论功能即将上线')
  }

  async function onShare() {
    if (!article) return
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, url })
      } catch {
        /* user cancelled */
      }
    } else {
      try {
        await navigator.clipboard.writeText(url)
        show('链接已复制')
      } catch {
        show('分享失败')
      }
    }
  }

  /* ── loading ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 bg-surface px-3 shadow-[0_2px_8px_var(--shadow-color)]">
          <button onClick={() => navigate(-1)} className="flex h-9 w-9 items-center justify-center text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="font-medium text-foreground">阅读详情</span>
        </header>
        <CardSkeleton />
      </div>
    )
  }

  /* ── error / missing ── */
  if (failed || !article) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <p className="text-muted-foreground">文章加载失败或不存在</p>
        <button
          onClick={() => navigate(-1)}
          className="rounded-[12px] bg-brand px-6 py-2 text-sm font-medium text-brand-foreground"
        >
          返回
        </button>
      </div>
    )
  }

  /* ── loaded ── */
  return (
    <div className="min-h-screen bg-background pb-24">
      {/* top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 bg-surface px-3 shadow-[0_2px_8px_var(--shadow-color)]">
        <button onClick={() => navigate(-1)} className="flex h-9 w-9 items-center justify-center text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span className="truncate font-medium text-foreground">{article.title}</span>
      </header>

      <article className="px-4 pt-4">
        {/* hero */}
        {article.cover_image && (
          <img src={article.cover_image} alt="" className="mb-4 w-full rounded-[12px] object-cover" />
        )}

        {/* title (font-serif bold) */}
        <h1 className="mb-2 font-serif text-xl font-bold leading-snug text-foreground">{article.title}</h1>

        {/* meta row */}
        <div className="mb-5 flex flex-wrap items-center gap-1 text-sm text-subtle">
          <span>头条新闻</span>
          <span>·</span>
          <span>{timeAgo(article.published_at)}</span>
          <span>·</span>
          <span>{article.view_count}阅读</span>
        </div>

        {/* body */}
        <div className="max-w-none">
          <Markdown remarkPlugins={[remarkGfm]} components={mdComponents}>
            {article.content}
          </Markdown>
        </div>

        {/* recommendations */}
        {related.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-base font-semibold text-foreground">相关推荐</h2>
            <div className="no-scrollbar flex gap-3 overflow-x-auto">
              {related.map((a) => (
                <div key={a.id} className="w-[280px] shrink-0">
                  <NewsCard article={a} variant="left-image" />
                </div>
              ))}
            </div>
          </section>
        )}
      </article>

      {/* bottom sticky interaction rail (§3.4 style) */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[430px] items-center justify-around py-2">
          <button onClick={toggleLike} className="flex flex-1 flex-col items-center gap-1 py-1">
            <Heart className={cn('h-6 w-6', liked && 'fill-brand text-brand', !liked && 'text-subtle')} />
            <span className={cn('text-xs', liked ? 'text-brand' : 'text-subtle')}>
              {article.like_count + (liked ? 1 : 0)}
            </span>
          </button>
          <button onClick={toggleCollect} className="flex flex-1 flex-col items-center gap-1 py-1">
            <Bookmark
              className={cn('h-6 w-6', collected && 'fill-brand text-brand', !collected && 'text-subtle')}
            />
            <span className={cn('text-xs', collected ? 'text-brand' : 'text-subtle')}>收藏</span>
          </button>
          <button onClick={onComment} className="flex flex-1 flex-col items-center gap-1 py-1 text-subtle">
            <MessageCircle className="h-6 w-6" />
            <span className="text-xs">评论</span>
          </button>
          <button onClick={onShare} className="flex flex-1 flex-col items-center gap-1 py-1 text-subtle">
            <Share2 className="h-6 w-6" />
            <span className="text-xs">分享</span>
          </button>
        </div>
      </div>
    </div>
  )
}
