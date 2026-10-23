// main.jsx
// PURPOSE: the entry point. Vite loads this file first (see index.html).
// It imports global CSS, wraps the app in all the "providers" it needs, and
// mounts React into <div id="root">.
//
// DATA FLOW (outside -> inside):
//   BrowserRouter  -> gives every component the current URL (React Router)
//   ToastProvider  -> showToast() for pop-up messages
//   WishlistProvider / CartProvider -> shared shopping state (saved in localStorage)
//   App            -> the routes and pages
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// CSS order matters: Bootstrap parts first, Tailwind last so our utilities win.
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'
import './styles/bootstrap-parts.scss'
import './styles/index.css'

import App from './App'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'
import { ToastProvider } from './context/ToastContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  // StrictMode runs extra checks in development (it renders twice on purpose to
  // catch bugs). It has no effect in the production build.
  <React.StrictMode>
    {/* The "future" flags opt in to React Router v7 behaviour now and silence its console warnings */}
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <WishlistProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </WishlistProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
