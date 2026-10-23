// pages/Home.jsx
// PURPOSE: the home page. It only arranges sections in the order the brief
// asks for; each section is its own component in components/home/.
// (The announcement bar and footer come from Layout, so they wrap every page.)
//
// DATA FLOW: none here. Each section imports the data it needs itself, which
// keeps this file a simple, readable table of contents.
import HeroSlider from '../components/home/HeroSlider'
import NewArrivals from '../components/home/NewArrivals'
import CategoryGrid from '../components/home/CategoryGrid'
import SaleSection from '../components/home/SaleSection'
import CoutureBanner from '../components/home/CoutureBanner'
import SpottedSlider from '../components/home/SpottedSlider'
import InstagramGrid from '../components/home/InstagramGrid'
import NewsletterBand from '../components/home/NewsletterBand'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function Home() {
  useDocumentTitle() // no title = brand name + tagline

  return (
    <>
      {/* 1. Announcement bar is rendered by Layout above the header */}
      {/* 2. Hero slider linking to the three seasonal collections */}
      <HeroSlider />
      {/* 3. New Arrivals with Kehkashan | Wild Bloom | Summer Edition tabs */}
      <NewArrivals />
      {/* 4. Shop by Category */}
      <CategoryGrid />
      {/* 5. Lawn sale with old prices and discount badges */}
      <SaleSection />
      {/* 6. ZC Couture full-width banner */}
      <CoutureBanner />
      {/* 7. ZC Spotted slider */}
      <SpottedSlider />
      {/* 8. Instagram-style grid */}
      <InstagramGrid />
      {/* 9. Newsletter (the footer follows from Layout) */}
      <NewsletterBand />
    </>
  )
}
