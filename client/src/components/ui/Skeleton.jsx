// Grey pulsing placeholders shown while data loads. They match the shape of the real cards,
// so the page doesn't jump when content arrives.
export const Skeleton = ({ className = '' }) => <div className={`animate-pulse bg-slate-700/40 rounded-lg ${className}`} />

const grids = {
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
}

// Generic card skeleton grid
export const CardGridSkeleton = ({ count = 3, cols = 3, withImage = false, cardClass = '' }) => (
  <div className={`grid ${grids[cols]} gap-6`} aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden ${cardClass}`}>
        {withImage && <Skeleton className="h-48 rounded-none" />}
        <div className="p-6 space-y-3">
          {!withImage && <Skeleton className="w-12 h-12 rounded-xl" />}
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </div>
      </div>
    ))}
  </div>
)

// Stacked rows (FAQs, case studies, service detail rows)
export const ListSkeleton = ({ count = 4, rowClass = 'h-16' }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, i) => (
      <Skeleton key={i} className={`w-full rounded-xl ${rowClass}`} />
    ))}
  </div>
)
