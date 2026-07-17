import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, X } from 'lucide-react'
import { searchSuggest, searchArticles } from '@/features/search'
import type { Article } from '@/entities/article'
import { useToast } from '@/app/providers/ToastContext'
import { NewsCard } from '@/shared/components/NewsCard'
import { CardSkeleton } from '@/shared/ui/skeleton'
import { cn } from '@/shared/lib/utils'

/** Seed tags shown in the initial empty state (热门搜索). */
const HOT_TAGS = ['人工智能', '大模型', '新能源汽车', '奥运会'] as const

export function SearchPage() {
  const navigate = useNavigate()
  const { show } = useToast()

  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const aliveRef = useRef(true)

  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<Article[]>([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Auto-focus the input on mount.
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Tear down in-flight timers / async work on unmount.
  useEffect(() => {
    return () => {
      aliveRef.current = false
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  function runSearch(term: string) {
    const q = term.trim()
    if (!q) return
    // A manual submit cancels any pending debounce to avoid a duplicate call.
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
    setShowSuggestions(false)
    setLoading(true)
    setHasSearched(false)
    searchArticles(q, { page_size: 20 })
      .then((res) => {
        if (aliveRef.current) setHits(res.hits)
      })
      .catch((e: unknown) => {
        if (aliveRef.current) {
          show(e instanceof Error ? e.message : '搜索失败')
          setHits([])
        }
      })
      .finally(() => {
        if (aliveRef.current) {
          setLoading(false)
          setHasSearched(true)
        }
      })
  }

  function handleChange(value: string) {
    setQuery(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const q = value.trim()
    if (q === '') {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }
    // Debounced search (300ms): fetch suggestions, then run the full search
    // once the debounce settles on a non-empty query.
    debounceRef.current = setTimeout(() => {
      searchSuggest(q)
        .then((res) => {
          if (aliveRef.current) {
            setSuggestions(res.suggestions)
            setShowSuggestions(true)
          }
        })
        .catch(() => {
          // Suggestions are auxiliary; swallow errors to avoid noisy toasts.
          if (aliveRef.current) setSuggestions([])
        })
      runSearch(q)
    }, 300)
  }

  function handlePickSuggestion(s: string) {
    setQuery(s)
    setSuggestions([])
    setShowSuggestions(false)
    runSearch(s)
  }

  function handleTagTap(tag: string) {
    setQuery(tag)
    setSuggestions([])
    setShowSuggestions(false)
    runSearch(tag)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      setShowSuggestions(false)
      runSearch(query)
    }
  }

  function handleClear() {
    setQuery('')
    setSuggestions([])
    setShowSuggestions(false)
    setHits([])
    setHasSearched(false)
    inputRef.current?.focus()
  }

  return (
    <div className="mx-auto min-h-screen max-w-[430px] bg-background">
      {/* ── Sticky top bar (no app header present on this page) ── */}
      <div className="sticky top-0 z-40 border-b border-border bg-surface px-3 py-2.5">
        <div className="relative flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            aria-label="返回"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground active:bg-muted"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => handleChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="搜索新闻、话题"
              className="h-9 w-full rounded-[10px] bg-muted pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground outline-none"
            />
            {query !== '' && (
              <button
                onClick={handleClear}
                aria-label="清除"
                className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground active:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Suggestion dropdown overlays the bar, anchored below the input. */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-[10px] border border-border bg-surface shadow-[0_2px_8px_var(--shadow-color)]">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => handlePickSuggestion(s)}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-foreground active:bg-muted"
                >
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{s}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Content area: initial / searching / results / empty ── */}
      <div className="px-4 pt-4 pb-6">
        {loading ? (
          <CardSkeleton />
        ) : hasSearched && hits.length === 0 ? (
          <div className="flex flex-col items-center pt-24 text-muted-foreground">
            <Search className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm">未找到相关结果</p>
          </div>
        ) : hits.length > 0 ? (
          <div className="space-y-3">
            <p className="pb-1 text-xs text-muted-foreground">
              共 {hits.length} 条结果
            </p>
            {hits.map((a, i) => (
              <NewsCard key={a.id} article={a} variant={i % 2 === 0 ? 'left-image' : 'text'} />
            ))}
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <span className="text-brand">●</span>
              <span>热门搜索</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {HOT_TAGS.map((tag, i) => (
                <button
                  key={tag}
                  onClick={() => handleTagTap(tag)}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-medium active:opacity-70',
                    i % 2 === 0 ? 'bg-brand-light text-brand' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
