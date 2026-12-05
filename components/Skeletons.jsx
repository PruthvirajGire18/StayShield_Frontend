export function KpiGridSkeleton({ count = 4, colsClass = 'xl:grid-cols-4' }) {
  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${colsClass}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="surface-card space-y-3 p-5">
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200/80" />
            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
          </div>
          <div className="h-7 w-24 animate-pulse rounded bg-slate-200/80" />
          <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 4, cols = 6 }) {
  return (
    <div className="table-shell">
      <div className="border-b border-slate-200/90 bg-slate-50/80 px-4 py-3.5">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((_, idx) => (
            <div key={idx} className="h-3 w-20 animate-pulse rounded bg-slate-200/80" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="grid items-center gap-4 px-4 py-4"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div
                key={cIdx}
                className={`h-4 animate-pulse rounded bg-slate-100 ${cIdx === 0 ? 'w-24' : 'w-full max-w-[140px]'}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 2 }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="surface-card space-y-4 p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-44 animate-pulse rounded bg-slate-200/80" />
              <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-7 w-28 animate-pulse rounded-lg bg-slate-100" />
          </div>
          <div className="h-14 animate-pulse rounded-lg bg-slate-100/80" />
          <div className="h-10 animate-pulse rounded-lg bg-slate-100/80" />
        </div>
      ))}
    </div>
  );
}
