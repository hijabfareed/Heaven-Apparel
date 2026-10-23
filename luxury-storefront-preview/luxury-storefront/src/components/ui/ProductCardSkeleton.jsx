// components/ui/ProductCardSkeleton.jsx
// PURPOSE: a grey shimmering outline of a ProductCard, shown while products
// are "loading" (see hooks/useSimulatedLoading.js). It keeps the page layout
// steady so nothing jumps when the real cards appear.
export default function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton aspect-portrait w-full" />
      <div className="skeleton mt-4 h-3 w-1/3" />
      <div className="skeleton mt-3 h-5 w-2/3" />
      <div className="skeleton mt-3 h-4 w-1/4" />
    </div>
  )
}
