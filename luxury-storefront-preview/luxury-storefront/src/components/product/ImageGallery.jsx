// components/product/ImageGallery.jsx
// PURPOSE: product photos with
//   - thumbnails to switch the main image (desktop),
//   - hover-to-zoom that follows the mouse (desktop),
//   - a swipeable slider with dots (phones),
//   - a full-screen viewer in a React-Bootstrap <Modal> when the image is clicked.
//
// DATA FLOW: Product.jsx passes the product's images array + name.
// "activeIndex" (state) decides which photo is shown in the main frame.
import { useState } from 'react'
import Modal from 'react-bootstrap/Modal'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination } from 'swiper/modules'
import { ZoomIn } from 'lucide-react'
import SmartImage from '../ui/SmartImage'

export default function ImageGallery({ images, name }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 })
  const [fullscreen, setFullscreen] = useState(false)

  // Work out where the mouse is inside the image as a percentage, and use it as
  // the zoom's transform-origin so the part under the cursor is magnified.
  const handleMouseMove = (e) => {
    // getBoundingClientRect() returns the element's position and size on screen.
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setZoom({ active: true, x, y })
  }

  return (
    <>
      {/* ---------- Phones: swipe slider ---------- */}
      <div className="lg:hidden">
        <Swiper modules={[Pagination]} pagination={{ clickable: true }} className="swiper-dark">
          {images.map((src, i) => (
            <SwiperSlide key={src + i}>
              <button type="button" className="block w-full" onClick={() => { setActiveIndex(i); setFullscreen(true) }}>
                <SmartImage src={src} alt={`${name} view ${i + 1}`} eager={i === 0} className="aspect-portrait w-full object-cover" />
              </button>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* ---------- Desktop: thumbnails + zoomable main image ---------- */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-[88px_1fr]">
        <div className="flex flex-col gap-3">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Show image ${i + 1}`}
              className={`overflow-hidden border transition ${i === activeIndex ? 'border-charcoal' : 'border-transparent opacity-60 hover:opacity-100'}`}
            >
              <SmartImage src={src} alt="" className="aspect-portrait w-full object-cover" />
            </button>
          ))}
        </div>

        <div
          className="relative cursor-zoom-in overflow-hidden bg-ivory-deep"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setZoom((z) => ({ ...z, active: false }))}
          onClick={() => setFullscreen(true)}
        >
          <SmartImage
            src={images[activeIndex]}
            alt={name}
            eager
            className="aspect-portrait w-full object-cover transition-transform duration-200 ease-out"
            style={{
              transform: zoom.active ? 'scale(2)' : 'scale(1)',
              transformOrigin: `${zoom.x}% ${zoom.y}%`,
            }}
          />
          <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-2 bg-ivory/90 px-3 py-2 text-[10px] uppercase tracking-[0.2em]">
            <ZoomIn size={14} /> Hover to zoom, click to expand
          </span>
        </div>
      </div>

      {/* ---------- Full-screen viewer ---------- */}
      <Modal show={fullscreen} onHide={() => setFullscreen(false)} fullscreen contentClassName="bg-charcoal">
        <Modal.Header closeButton closeVariant="white" className="border-0" />
        <Modal.Body className="flex items-center p-0">
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            initialSlide={activeIndex}
            className="h-full w-full"
          >
            {images.map((src, i) => (
              <SwiperSlide key={src + i} className="!flex items-center justify-center">
                <SmartImage src={src} alt={`${name} view ${i + 1}`} className="max-h-[85vh] w-auto object-contain" />
              </SwiperSlide>
            ))}
          </Swiper>
        </Modal.Body>
      </Modal>
    </>
  )
}
