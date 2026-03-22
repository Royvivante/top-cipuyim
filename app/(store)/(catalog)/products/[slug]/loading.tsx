export default function ProductDetailLoading() {
  return (
    <div className="container-site py-8 md:py-12 animate-pulse">
      {/* Breadcrumb skeleton */}
      <div className="flex items-center gap-2 mb-6">
        <div className="h-4 w-16 bg-surface-elevated rounded" />
        <div className="h-4 w-3 bg-surface-elevated rounded" />
        <div className="h-4 w-12 bg-surface-elevated rounded" />
        <div className="h-4 w-3 bg-surface-elevated rounded" />
        <div className="h-4 w-32 bg-surface-elevated rounded" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
        {/* Gallery skeleton */}
        <div className="space-y-3">
          <div className="aspect-[4/3] rounded-xl bg-surface-elevated" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="w-16 h-16 md:w-20 md:h-20 rounded-lg bg-surface-elevated shrink-0" />
            ))}
          </div>
        </div>

        {/* Info skeleton */}
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="h-6 w-16 bg-surface-elevated rounded-full" />
            <div className="h-6 w-12 bg-surface-elevated rounded-full" />
          </div>
          <div className="h-4 w-20 bg-surface-elevated rounded" />
          <div className="h-8 w-3/4 bg-surface-elevated rounded" />
          <div className="flex gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="w-4 h-4 bg-surface-elevated rounded" />
            ))}
          </div>
          <div className="h-10 w-32 bg-surface-elevated rounded" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-surface-elevated rounded" />
            <div className="h-4 w-5/6 bg-surface-elevated rounded" />
          </div>
          <div className="flex gap-3 pt-2">
            <div className="flex-1 h-12 bg-surface-elevated rounded-lg" />
            <div className="flex-1 h-12 bg-surface-elevated rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
