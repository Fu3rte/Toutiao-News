import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePublishArticle } from '@/features/publish/queries'
import { ARTICLE_CATEGORIES } from '@/entities/article/config/categories'
import { useToast } from '@/shared/ui/toast'
import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'
import { Camera } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function PublishPage() {
  const { show } = useToast()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<(typeof ARTICLE_CATEGORIES)[number]['value']>(ARTICLE_CATEGORIES[0].value)
  const [coverImage, setCoverImage] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)

  const publish = usePublishArticle()

  const onPickFile = useCallback(() => {
    fileRef.current?.click()
  }, [])

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => setCoverImage(String(reader.result))
      reader.readAsDataURL(file)
      // Reset so the same file can be re-selected later.
      e.target.value = ''
    },
    [],
  )

  function handleSubmit() {
    if (!title.trim()) {
      show('请输入标题')
      return
    }
    if (!content.trim()) {
      show('请输入正文内容')
      return
    }
    publish.mutate(
      {
        title: title.trim(),
        content,
        category,
        cover_image: coverImage || null,
        status: 'published',
      },
      {
        onSuccess: (article) => {
          show('发布成功')
          navigate(`/article/${article.id}`)
        },
        onError: (e) => {
          const msg = e instanceof Error ? e.message : '发布失败，请稍后重试'
          show(msg)
        },
      },
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      {/* Top bar */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-1 text-sm text-foreground"
        >
          取消
        </button>
        <span className="text-base font-semibold text-foreground">写文章</span>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={publish.isPending}
          className="px-1 text-sm font-medium text-brand disabled:opacity-50"
        >
          {publish.isPending ? '发布中…' : '发布'}
        </button>
      </header>

      <div className="flex-1 space-y-4 p-4">
        {/* Title */}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          placeholder="请输入标题"
          className="w-full bg-transparent py-2 text-xl font-semibold text-foreground outline-none placeholder:text-faint"
        />

        {/* Cover upload */}
        <button
          type="button"
          onClick={onPickFile}
          className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed border-border bg-surface transition-colors active:bg-muted"
        >
          {coverImage ? (
            <img
              src={coverImage}
              alt="封面预览"
              className="h-full w-full rounded-[10px] object-cover"
            />
          ) : (
            <>
              <Camera className="h-8 w-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                点击上传封面
              </span>
            </>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {ARTICLE_CATEGORIES.map((categoryOption) => (
            <button
              key={categoryOption.value}
              type="button"
              onClick={() => setCategory(categoryOption.value)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm transition-colors',
                category === categoryOption.value
                  ? 'bg-brand text-brand-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {categoryOption.label}
            </button>
          ))}
        </div>

        {/* Body + preview toggle */}
        <div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="请输入正文（支持 Markdown）"
            className={cn(
              'w-full resize-none rounded-[12px] border border-border bg-surface p-3 text-sm leading-6 text-foreground outline-none transition-colors focus:border-brand',
              preview ? 'hidden' : 'block min-h-[50vh]',
            )}
          />
          {preview && (
            <div className="min-h-[50vh] rounded-[12px] border border-border bg-surface p-3 text-sm leading-6 text-foreground">
              {content.trim() ? (
                <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
              ) : (
                <span className="text-faint">暂无内容可预览</span>
              )}
            </div>
          )}
          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={preview}
              onChange={(e) => setPreview(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-brand)]"
            />
            预览 Markdown
          </label>
        </div>

        {/* Publish button (mobile-friendly, pinned to content flow) */}
        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={publish.isPending}
        >
          {publish.isPending ? '发布中…' : '发布'}
        </Button>
      </div>
    </div>
  )
}
