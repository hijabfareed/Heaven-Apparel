// components/ui/ProductSlider.jsx
// PURPOSE: a horizontal Swiper carousel of ProductCards with custom arrows.
// Used by New Arrivals, ZC Spotted and "You may also like".
// DATA FLOW: parent passes an array of products; we map each to a <SwiperSlide>.
import { useRef } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation } from 'swiper/modules'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from './ProductCard'

export default function ProductSlider({ products }) {
  // useRef stores the Swiper instance so our own buttons can call slidePrev/slideNext.
  const swiperRef = useRef(null)

  return (
    <div className="relative">
      <Swiper
        modules={[Navigation]}
        onSwiper={(swiper) => {
          swiperRef.current = swiper
        }}
        spaceBetween={16}
        slidesPerView={1.6}
        /* breakpoints: how many cards to show at each screen width (in px) */
        breakpoints={{
          640: { slidesPerView: 2.4, spaceBetween: 20 },
          1024: { slidesPerView: 3.3, spaceBetween: 24 },
          1280: { slidesPerView: 4, spaceBetween: 28 },
        }}
      >
        {products.map((product) => (
          <SwiperSlide key={product.id}>
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom arrows, only on large screens (phones swipe) */}
      <button
        type="button"
        aria-label="Previous products"
        onClick={() => swiperRef.current?.slidePrev()}
        className="absolute -left-5 top-[38%] z-10 hidden h-11 w-11 items-center justify-center rounded-full bg-ivory-card shadow-soft transition hover:bg-charcoal hover:text-ivory lg:flex"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        aria-label="Next products"
        onClick={() => swiperRef.current?.slideNext()}
        className="absolute -right-5 top-[38%] z-10 hidden h-11 w-11 items-center justify-center rounded-full bg-ivory-card shadow-soft transition hover:bg-charcoal hover:text-ivory lg:flex"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
