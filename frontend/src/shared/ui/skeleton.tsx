import { cn } from '@/shared/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-[10px] bg-muted', className)} />
}

/** A stack of skeleton rows that mimics a news card list. */
export function CardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 px-4 py-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-3 rounded-[12px] bg-surface p-3 shadow-[0_2px_8px_var(--shadow-color)]">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-[85%]" />
            <Skeleton className="h-4 w-[60%]" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-[72px] w-24 shrink-0" />
        </div>
      ))}
    </div>
  )
}
