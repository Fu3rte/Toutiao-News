import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderOpen } from 'lucide-react'
import { listArticles } from '@/entities/article'
import { listFolders } from '@/entities/collect-folder'
import type { Article } from '@/entities/article'
import type { CollectFolder } from '@/entities/collect-folder'
import { useAuth } from '@/app/providers/AuthContext'
import { useToast } from '@/app/providers/ToastContext'
import { NewsCard } from '@/shared/components/NewsCard'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { cn } from '@/shared/lib/utils'

export function CollectionsPage() {
  const { isAuthed, loading } = useAuth()
  const navigate = useNavigate()
  const { show } = useToast()

  useEffect(() => {
    if (!loading && !isAuthed) navigate('/login')
  }, [loading, isAuthed, navigate])

  const [folders, setFolders] = useState<CollectFolder[]>([])
  const [activeFolderId, setActiveFolderId] = useState<number | null>(null)
  const [articles, setArticles] = useState<Article[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const [arts] = await Promise.all([
          listArticles({ page_size: 50 }).catch(() => ({ data: [], total: 0 })),
          listFolders()
            .then((f) => {
              if (active) setFolders(f)
            })
            .catch(() => {
              if (active) setFolders([])
            }),
        ])
        if (active) setArticles(arts.data)
      } catch {
        if (active) {
          setArticles([])
          show('收藏加载失败')
        }
      } finally {
        if (active) setLoadingData(false)
      }
    })()
    return () => {
      active = false
    }
  }, [show])

  return (
    <div className="min-h-screen bg-background">
      {/* sticky top bar under the 68px app header */}
      <div className="sticky top-[68px] z-30 flex h-12 items-center justify-between bg-background px-4">
        <h1 className="text-title font-semibold text-foreground">我的收藏</h1>
      </div>

      {/* folder filter pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
        <button
          onClick={() => setActiveFolderId(null)}
          className={cn(
            'shrink-0 rounded-full px-3 py-1 text-sm',
            activeFolderId === null
              ? 'bg-brand font-medium text-brand-foreground'
              : 'bg-muted text-muted-foreground',
          )}
        >
          全部
        </button>
        {folders.map((f) => (
          <button
            key={f.id}
            onClick={() => {
              setActiveFolderId(f.id)
              show('按收藏夹筛选（即将上线）')
            }}
            className={cn(
              'shrink-0 rounded-full px-3 py-1 text-sm',
              activeFolderId === f.id
                ? 'bg-brand font-medium text-brand-foreground'
                : 'bg-muted text-muted-foreground',
            )}
          >
            <FolderOpen className="mr-1 inline h-3.5 w-3.5" />
            {f.name}
          </button>
        ))}
      </div>

      {/* article list */}
      {loadingData ? (
        <CardSkeleton />
      ) : articles.length === 0 ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground">暂无收藏</div>
      ) : (
        <div className="space-y-3 px-4 pb-6">
          {articles.map((a, i) => (
            <NewsCard key={a.id} article={a} variant={i % 2 === 0 ? 'left-image' : 'text'} />
          ))}
        </div>
      )}
    </div>
  )
}
