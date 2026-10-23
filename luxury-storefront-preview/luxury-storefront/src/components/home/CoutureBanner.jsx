// components/home/CoutureBanner.jsx
// PURPOSE: the full-width ZC Couture promo with a "Shop Now" button.
// The photo moves slightly slower than the page while scrolling (parallax).
//
// DATA FLOW: text/image from data/collections.js (couture). Framer Motion's
// useScroll reports how far this section has scrolled through the screen,
// and useTransform maps that 0 -> 1 progress to a -10% -> 10% vertical shift.
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { couture } from '../../data/collections'
import SmartImage from '../ui/SmartImage'

export default function CoutureBanner() {
  const ref = useRef(null)
  // offset: start tracking when the section's top hits the screen bottom,
  // stop when its bottom hits the screen top.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%'])

  return (
    <section ref={ref} className="relative h-[80vh] min-h-[520px] overflow-hidden bg-charcoal">
      <motion.div style={{ y }} className="absolute inset-[-10%_0]">
        <SmartImage fallbackLabel="" src={couture.image} alt={couture.title} className="h-full w-full object-cover" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/40 to-transparent" />

      <div className="container-luxe relative flex h-full items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9 }}
          className="max-w-lg text-ivory"
        >
          <p className="text-[11px] uppercase tracking-[0.35em] text-champagne-light">{couture.eyebrow}</p>
          <h2 className="mt-4 text-6xl sm:text-7xl">{couture.title}</h2>
          <div className="my-6 h-px w-20 bg-champagne" />
          <p className="text-sm leading-relaxed text-ivory/80 sm:text-base">{couture.text}</p>
          <Link to={couture.to} className="btn-light-luxe mt-8">
            {couture.cta} <ArrowRight size={14} />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
