import { type RefObject } from 'react'

export const CATEGORIES = [
  { key: '', label: '推荐' },
  { key: 'tech', label: '科技' },
  { key: 'finance', label: '财经' },
  { key: 'sports', label: '体育' },
  { key: 'entertainment', label: '娱乐' },
  { key: 'world', label: '国际' },
  { key: 'education', label: '教育' },
] as const

/**
 * Horizontal scrollable channel tab bar.
 * `scrollRef` is wired so the parent (HomePage) can scroll it into view.
 */
export function CategoryTabs({
  active,
  onChange,
  scrollRef,
}: {
  active: string
  onChange: (key: string) => void
  scrollRef?: RefObject<HTMLDivElement | null>
}) {
  return (
    <div
      ref={scrollRef}
      className="no-scrollbar sticky top-[68px] z-40 flex overflow-x-auto border-b border-border bg-surface"
    >
      {CATEGORIES.map((c) => {
        const selected = active === c.key
        return (
          <button
            key={c.key}
            onClick={() => onChange(c.key)}
            className={`relative h-10 whitespace-nowrap px-3 text-body transition ${
              selected ? 'font-semibold text-brand' : 'text-muted-foreground'
            }`}
          >
            {c.label}
            {selected && (
              <span className="absolute bottom-0 left-1/2 h-[2px] w-5 -translate-x-1/2 rounded-full bg-brand" />
            )}
          </button>
        )
      })}
    </div>
  )
}
