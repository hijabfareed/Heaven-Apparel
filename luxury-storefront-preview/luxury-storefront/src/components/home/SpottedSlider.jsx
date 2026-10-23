// components/home/SpottedSlider.jsx
// PURPOSE: "ZC Spotted": a slider of the pieces our muses were seen in.
// DATA FLOW: getProductsByCollection('zc-spotted') -> ProductSlider.
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getProductsByCollection } from '../../data/products'
import SectionHeading from '../ui/SectionHeading'
import ProductSlider from '../ui/ProductSlider'

const spotted = getProductsByCollection('zc-spotted')

export default function SpottedSlider() {
  return (
    <section className="container-luxe py-20 lg:py-28">
      <SectionHeading eyebrow="As seen on" title="ZC Spotted" text="The pieces our muses wore to the season's biggest weddings, dinners and red carpets." />
      <ProductSlider products={spotted} />
      <div className="mt-12 text-center">
        <Link to="/collections/zc-spotted" className="link-underline inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em]">
          See every spotted look <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  )
}
