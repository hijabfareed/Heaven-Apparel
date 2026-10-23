// components/ui/ProductGrid.jsx
// PURPOSE: a responsive grid of ProductCards (2 columns on phones, up to 4 on
// desktop). Shows skeletons while loading. Cards fade up one after another.
// DATA FLOW: parent passes an array of products (already filtered/sorted).
import { motion } from 'framer-motion'
import ProductCard from './ProductCard'
import ProductCardSkeleton from './ProductCardSkeleton'

export default function ProductGrid({ products, loading = false, skeletonCount = 8, columns = 4 }) {
  // Pick column classes from a lookup object instead of a long if/else.
  const cols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
  }[columns]

  return (
    <div className={`grid gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 ${cols}`}>
      {loading
        ? /* Array.from({ length: n }) makes n empty slots we can map over for skeletons. */
          Array.from({ length: skeletonCount }).map((_, i) => <ProductCardSkeleton key={i} />)
        : products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              /* A small delay per card (capped) creates a gentle "stagger" effect. */
              transition={{ duration: 0.5, delay: Math.min(index % 8, 7) * 0.05 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
    </div>
  )
}
