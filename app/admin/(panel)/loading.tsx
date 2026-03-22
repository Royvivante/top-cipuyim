export default function AdminPanelLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Title skeleton */}
      <div>
        <div className="h-6 w-48 bg-white/10 rounded mb-2" />
        <div className="h-4 w-32 bg-white/5 rounded" />
      </div>
      {/* Content skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-white/10 bg-white/5 p-5 h-28" />
        ))}
      </div>
    </div>
  );
}
