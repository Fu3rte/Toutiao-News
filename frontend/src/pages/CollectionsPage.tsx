import { useEffect, useState } from 'react'
import { FolderOpen } from 'lucide-react'
import { ArticleCard } from '@/entities/article/ui/ArticleCard'
import { useFolders } from '@/entities/collect-folder/queries'
import { useCollections } from '@/features/collections/queries'
import { useToast } from '@/shared/ui/toast'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { cn } from '@/shared/lib/utils'

export function CollectionsPage() {
  const { show } = useToast()
  const [activeFolderId, setActiveFolderId] = useState<number | null>(null)
  const { data, isLoading, isError } = useCollections(activeFolderId)
  const { data: folders } = useFolders()

  useEffect(() => {
    if (isError) show('收藏加载失败')
  }, [isError, show])

  const articles = data?.data ?? []
  const folderList = folders ?? []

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
        {folderList.map((f) => (
          <button
            key={f.id}
            onClick={() => setActiveFolderId(f.id)}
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
      {isLoading ? (
        <CardSkeleton />
      ) : articles.length === 0 ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground">暂无收藏</div>
      ) : (
        <div className="space-y-3 px-4 pb-6">
          {articles.map((a, i) => (
            <ArticleCard key={a.id} article={a} variant={i % 2 === 0 ? 'left-image' : 'text'} />
          ))}
        </div>
      )}
    </div>
  )
}
