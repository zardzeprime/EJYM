export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="glass-surface space-y-2.5 rounded-2xl p-4">
      <div className="skeleton-shimmer h-3 w-24 rounded-full" />
      <div className="skeleton-shimmer h-4 w-3/4 rounded-lg" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="skeleton-shimmer h-3 rounded-md"
          style={{ width: `${88 - idx * 14}%` }}
        />
      ))}
    </div>
  );
}
