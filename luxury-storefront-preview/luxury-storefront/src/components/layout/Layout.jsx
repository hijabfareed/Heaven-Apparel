// components/layout/Layout.jsx
// PURPOSE: the frame around every page: announcement bar + header at the top,
// footer at the bottom, plus the cart drawer and search overlay that can open
// from anywhere. It also animates between pages.
//
// DATA FLOW: App.jsx renders <Layout> as the parent route. The current page
// arrives through useOutlet(). The search overlay's open/closed state lives
// here and is passed down to Header (to open it) and SearchOverlay (to show it).
import { useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import AnnouncementBar from './AnnouncementBar'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import SearchOverlay from './SearchOverlay'
import WhatsAppButton from './WhatsAppButton'

// While a page is animating OUT, React Router has already switched to the new
// page. Freezing the outlet in state keeps the OLD page on screen until its exit
// animation finishes. useState(initial) only uses "initial" on the first render.
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}

export default function Layout() {
  // useLocation() gives the current URL; we use pathname as the animation key.
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const isHome = location.pathname === '/'

  return (
    <div className="flex min-h-screen flex-col">
      {/* Fixed top block: announcement bar + main header */}
      <div className="fixed inset-x-0 top-0 z-50">
        <AnnouncementBar />
        <Header transparentAtTop={isHome} onOpenSearch={() => setSearchOpen(true)} />
      </div>

      {/* Spacer so content on inner pages is not hidden under the fixed header.
          The home page hero is meant to sit underneath the transparent header. */}
      {!isHome && <div className="h-[100px] lg:h-[116px]" aria-hidden="true" />}

      {/* AnimatePresence lets the old page play its exit animation before the
          new page enters. mode="wait" = finish exit first, then enter. */}
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.main
          key={location.pathname}
          className="flex-1"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <FrozenOutlet />
        </motion.main>
      </AnimatePresence>

      <Footer />

      {/* Overlays that can open on any page */}
      <CartDrawer />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <WhatsAppButton />
    </div>
  )
}
