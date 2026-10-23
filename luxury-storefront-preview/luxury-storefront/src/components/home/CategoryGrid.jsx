// components/home/CategoryGrid.jsx
// PURPOSE: "Shop by Category" tiles: Unstitched, Casual Pret, Luxury Pret,
// Semi Formals, Formals, Bridals. Each links to /collections/<category-slug>.
// DATA FLOW: categories from data/collections.js; the product count per
// category is computed from data/products.js with filter().length.
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { categories } from '../../data/collections'
import { products } from '../../data/products'
import SectionHeading from '../ui/SectionHeading'
import SmartImage from '../ui/SmartImage'

export default function CategoryGrid() {
  return (
    <section className="bg-ivory py-20 lg:py-28">
      <div className="container-luxe">
        <SectionHeading eyebrow="Curated for every occasion" title="Shop by Category" />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {categories.map((category, index) => {
            const count = products.filter((p) => p.category === category.slug).length
            return (
              <motion.div
                key={category.slug}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: (index % 3) * 0.1 }}
              >
                <Link to={`/collections/${category.slug}`} className="group relative block aspect-[4/5] overflow-hidden sm:aspect-[3/4]">
                  <SmartImage fallbackLabel="" src={category.image} alt={category.name} className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/10 to-transparent transition-opacity group-hover:opacity-90" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-ivory sm:p-7">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-champagne-light">{count} styles</p>
                    <h3 className="mt-1 text-2xl sm:text-4xl">{category.name}</h3>
                    <span className="mt-2 inline-block text-[11px] uppercase tracking-[0.2em] opacity-0 transition-all duration-500 group-hover:opacity-100 sm:mt-3">
                      Shop now
                    </span>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
