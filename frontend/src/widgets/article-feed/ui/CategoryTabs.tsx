import { type RefObject } from 'react'
import { FEED_CATEGORIES } from '@/entities/article/config/categories'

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
      {FEED_CATEGORIES.map((category) => {
        const selected = active === category.value
        return (
          <button
            key={category.value}
            onClick={() => onChange(category.value)}
            className={`relative h-10 whitespace-nowrap px-3 text-body transition ${
              selected ? 'font-semibold text-brand' : 'text-muted-foreground'
            }`}
          >
            {category.label}
            {selected && (
              <span className="absolute bottom-0 left-1/2 h-[2px] w-5 -translate-x-1/2 rounded-full bg-brand" />
            )}
          </button>
        )
      })}
    </div>
  )
}
