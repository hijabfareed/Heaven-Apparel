// ---------------------------------------------------------------------------
// Skeleton.jsx
// Loading placeholders. `Skeleton` is a shimmering block; `ProductCardSkeleton`
// has the exact shape of a ProductCard so the page does not jump when real
// data arrives. `Spinner` is used for small inline waits.
// ---------------------------------------------------------------------------
export function Skeleton({ className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-ivory-200 ${className}`}>
      {/* The moving highlight (keyframes defined in tailwind.config.js) */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="w-full">
      <Skeleton className="aspect-[3/4] w-full" />
      <Skeleton className="mt-3 h-3 w-1/3" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  );
}

export function Spinner({ className = '' }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-gold border-t-transparent ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
