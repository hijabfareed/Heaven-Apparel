// App.jsx
// PURPOSE: the route table. It maps each URL to a page component.
//
// DATA FLOW: React Router reads the browser URL -> picks the matching <Route>
// -> renders that page inside <Layout> (which adds the header, footer, cart
// drawer and the page-transition animation). URL pieces like ":slug" are read
// inside pages with the useParams() hook.
import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Search from './pages/Search'
import About from './pages/About'
import Contact from './pages/Contact'
import StoreLocator from './pages/StoreLocator'
import Faq from './pages/Faq'
import Returns from './pages/Returns'
import TrackOrder from './pages/TrackOrder'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      {/* A "layout route": every child route renders inside <Layout>'s <Outlet /> */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {/* /collections/all, /collections/kehkashan, /collections/formals ... */}
        <Route path="collections/:slug" element={<Shop />} />
        <Route path="shop" element={<Shop />} />
        <Route path="products/:slug" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="search" element={<Search />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="store-locator" element={<StoreLocator />} />
        <Route path="faq" element={<Faq />} />
        <Route path="returns" element={<Returns />} />
        <Route path="track-order" element={<TrackOrder />} />
        {/* "*" matches anything not listed above */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
