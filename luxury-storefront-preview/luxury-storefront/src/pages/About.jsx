// pages/About.jsx
// PURPOSE: the brand story page: an editorial layout of text and photos,
// a few brand numbers and the atelier's values.
// DATA FLOW: photos come from data/collections.js (PHOTOS) so they are easy to swap.
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Gem, Leaf, Scissors } from 'lucide-react'
import { PHOTOS } from '../data/collections'
import { products } from '../data/products'
import PageHeader from '../components/ui/PageHeader'
import SmartImage from '../components/ui/SmartImage'
import useDocumentTitle from '../hooks/useDocumentTitle'

const values = [
  { icon: Scissors, title: 'Hand finished', text: 'Every embellished piece passes through the hands of at least six karigars in our atelier.' },
  { icon: Gem, title: 'Heirloom quality', text: 'Pure silks, organzas and chiffons, chosen to be worn again and passed down.' },
  { icon: Leaf, title: 'Made with care', text: 'Small batches and made-to-order couture mean far less waste.' },
]

export default function About() {
  useDocumentTitle('About Us')

  // Numbers for the stats row. products.length is the live catalogue size.
  const stats = [
    { value: '2012', label: 'Founded in Karachi' },
    { value: '40+', label: 'Artisans in our atelier' },
    { value: products.length, label: 'Styles this season' },
    { value: '30+', label: 'Countries shipped to' },
  ]

  return (
    <>
      <PageHeader eyebrow="Our story" title="About Us" crumbs={[{ label: 'About Us' }]} />

      <section className="container-luxe grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <SmartImage fallbackLabel="" src={PHOTOS.aboutAtelier} alt="Inside the atelier" className="aspect-[4/5] w-full object-cover" />
        </motion.div>
        <div className="prose-luxe">
          <p className="eyebrow">Since 2012</p>
          <h2 className="!mt-3 text-5xl">Couture, rooted in heritage</h2>
          <p>
            Heaven Apparel began as a small bridal studio with one belief: that the techniques passed down through generations of
            Pakistani karigars deserve a modern, editorial stage.
          </p>
          <p>
            Today our atelier creates bridals, formals and pret that pair centuries-old craft such as mukesh, zardozi and dabka with
            clean silhouettes and a quiet, luxurious palette.
          </p>
          <Link to="/collections/kehkashan" className="btn-luxe mt-4">
            Explore Kehkashan
          </Link>
        </div>
      </section>

      {/* Stats row */}
      <section className="bg-charcoal py-16 text-ivory">
        <div className="container-luxe grid grid-cols-2 gap-10 text-center lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="font-serif text-5xl text-champagne">{s.value}</p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-ivory/70">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="container-luxe grid gap-10 py-20 md:grid-cols-3">
        {values.map(({ icon: Icon, title, text }) => (
          <div key={title} className="text-center">
            <Icon size={32} strokeWidth={1.2} className="mx-auto text-champagne-dark" />
            <h3 className="mt-5 text-3xl">{title}</h3>
            <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-charcoal-muted">{text}</p>
          </div>
        ))}
      </section>

      <section className="container-luxe pb-20">
        <SmartImage fallbackLabel="" src={PHOTOS.aboutRack} alt="Finished pieces in the atelier" className="aspect-[21/9] w-full object-cover" />
      </section>
    </>
  )
}
