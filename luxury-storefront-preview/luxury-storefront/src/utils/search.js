// utils/search.js
// PURPOSE: one shared search function so the search overlay and the Search
// page always return the same results.
// DATA FLOW: (query text) -> searchProducts(query) -> filtered products array.
import { products } from '../data/products'
import { categories, collections } from '../data/collections'

// Build readable names for category/collection slugs once, e.g. 'casual-pret' -> 'Casual Pret'.
// Object.fromEntries turns [[key, value], ...] pairs into a plain object.
const groupNames = Object.fromEntries([...collections, ...categories].map((g) => [g.slug, g.name]))

export function searchProducts(query) {
  // trim() removes spaces at the ends, toLowerCase() makes the match case-insensitive.
  const q = query.trim().toLowerCase()
  if (!q) return []

  // Split "raw silk kaftan" into words; a product must match EVERY word (every()).
  const words = q.split(/\s+/)

  return products.filter((p) => {
    // One long lowercase string with everything worth searching for this product.
    const haystack = [p.name, p.fabric, groupNames[p.category], ...p.collections.map((c) => groupNames[c]), p.description]
      .join(' ')
      .toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
