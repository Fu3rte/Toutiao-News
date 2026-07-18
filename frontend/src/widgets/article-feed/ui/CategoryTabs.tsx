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
      className="no-scrollbar sticky top-[68px] z-40 flex overflow-x-auto border-b border-border/80 bg-surface/95 px-1 shadow-[0_4px_12px_rgba(15,23,42,0.04)] backdrop-blur"
    >
      {FEED_CATEGORIES.map((category) => {
        const selected = active === category.value
        return (
          <button
            key={category.value}
            onClick={() => onChange(category.value)}
            className={`relative h-11 shrink-0 whitespace-nowrap px-3.5 text-body transition-colors duration-200 focus-visible:z-10 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-brand active:scale-[0.98] ${
              selected ? 'font-semibold text-brand' : 'text-muted-foreground hover:text-foreground'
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
