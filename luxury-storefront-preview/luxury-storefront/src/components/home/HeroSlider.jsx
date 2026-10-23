// components/home/HeroSlider.jsx
// PURPOSE: the full-screen hero at the top of the home page. Four slides
// (Kehkashan, Wild Bloom, Luxe Pret, Couture) appear one after another with a
// soft cross-fade and a slow zoom. Each slide shows the collection name in
// script type, a small spaced-out subtitle between two thin lines, and a large
// "SHOP NOW" call to action. The whole slide is a link to its collection.
//
// DATA FLOW: slides come from data/collections.js (heroSlides). Swiper handles
// autoplay, swiping and the dots; we keep the active slide index in state so
// only the visible slide's text animates in.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade, Pagination } from 'swiper/modules'
import { heroSlides } from '../../data/collections'
import SmartImage from '../ui/SmartImage'

export default function HeroSlider() {
  const [active, setActive] = useState(0)

  return (
    <section className="relative h-[100svh] min-h-[560px] w-full bg-charcoal" aria-label="Featured collections">
      <Swiper
        modules={[Autoplay, EffectFade, Pagination]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={1400}
        loop
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        /* realIndex is the slide number ignoring Swiper's loop copies */
        onSlideChange={(swiper) => setActive(swiper.realIndex)}
        className="h-full"
      >
        {heroSlides.map((slide, index) => {
          const isActive = active === index
          const right = slide.align === 'right'

          return (
            <SwiperSlide key={slide.script} className="relative overflow-hidden">
              <Link to={slide.to} className="block h-full w-full" aria-label={`${slide.script} ${slide.subtitle}: ${slide.cta}`}>
                {/* Background photo with a slow "Ken Burns" zoom while this slide is showing */}
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.1 }}
                  animate={{ scale: isActive ? 1 : 1.1 }}
                  transition={{ duration: 6.5, ease: 'easeOut' }}
                >
                  <SmartImage fallbackLabel="" src={slide.image} alt={`${slide.script} ${slide.subtitle}`} eager={index === 0} className="h-full w-full object-cover object-top" />
                </motion.div>

                {/* Gradient on the text side so the white type is always readable */}
                <div
                  className={`absolute inset-0 ${right ? 'bg-gradient-to-l' : 'bg-gradient-to-r'} from-black/60 via-black/25 to-black/5`}
                />
                <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />

                {/* Text block. Children animate in one by one (stagger) on the active slide. */}
                <div className={`container-luxe relative flex h-full items-center ${right ? 'justify-end' : 'justify-start'}`}>
                  <motion.div
                    initial="hidden"
                    animate={isActive ? 'show' : 'hidden'}
                    variants={{ show: { transition: { staggerChildren: 0.25, delayChildren: 0.4 } } }}
                    className="flex flex-col items-center text-center text-white sm:px-6 lg:px-16"
                  >
                    <motion.p variants={fadeUp} className="font-script text-6xl leading-none sm:text-7xl lg:text-[104px]">
                      {slide.script}
                    </motion.p>

                    <motion.div variants={fadeUp} className="mt-3 flex w-full items-center gap-3">
                      <span className="h-px flex-1 bg-white/70" />
                      <span className="font-brand text-[11px] uppercase tracking-[0.35em] sm:text-[13px]">{slide.subtitle}</span>
                      <span className="h-px flex-1 bg-white/70" />
                    </motion.div>

                    <motion.p
                      variants={fadeUp}
                      className="mt-6 font-brand text-5xl uppercase leading-none tracking-[0.02em] sm:text-7xl lg:text-[92px]"
                    >
                      {slide.cta}
                    </motion.p>
                  </motion.div>
                </div>
              </Link>
            </SwiperSlide>
          )
        })}
      </Swiper>
    </section>
  )
}

// Framer Motion "variants": named animation states reused by each text line.
// The parent switches between 'hidden' and 'show'; children follow in turn.
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: 'easeOut' } },
}
