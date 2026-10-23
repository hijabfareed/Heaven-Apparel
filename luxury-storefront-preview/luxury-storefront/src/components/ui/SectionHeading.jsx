// components/ui/SectionHeading.jsx
// PURPOSE: the centred "eyebrow + serif title + optional text" used to open
// every home page section, so all sections look consistent.
// It fades and slides in when it scrolls into view (Framer Motion "whileInView").
import { motion } from 'framer-motion'

export default function SectionHeading({ eyebrow, title, text, align = 'center', children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      /* once: true = animate only the first time it appears; amount = 40% must be visible */
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={`mb-10 flex flex-col gap-3 lg:mb-14 ${align === 'center' ? 'items-center text-center' : 'items-start text-left'}`}
    >
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="text-4xl leading-tight sm:text-5xl">{title}</h2>
      {text && <p className="max-w-xl text-sm leading-relaxed text-charcoal-muted">{text}</p>}
      {children}
    </motion.div>
  )
}
