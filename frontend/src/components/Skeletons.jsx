export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-3 border border-neutral-100 shadow-card flex flex-col gap-2.5">
      <div className="w-full aspect-square rounded-xl shimmer" />
      <div className="h-3 w-1/3 rounded-full shimmer" />
      <div className="h-4 w-4/5 rounded-full shimmer" />
      <div className="h-3 w-1/2 rounded-full shimmer" />
      <div className="flex items-center justify-between pt-1 mt-auto">
        <div className="h-5 w-14 rounded-full shimmer" />
        <div className="h-8 w-16 rounded-lg shimmer" />
      </div>
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-full aspect-square rounded-2xl shimmer" />
      <div className="h-3 w-3/4 rounded-full shimmer" />
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((__, j) => (
            <div key={j} className="h-5 rounded-md shimmer" />
          ))}
        </div>
      ))}
    </div>
  );
}
