# Heaven Apparel: luxury Pakistani couture storefront (React)

A production-style e-commerce **frontend** for a luxury women's fashion label: bridals, formals, luxury pret, casual pret and unstitched. It is built with **React + Vite (JSX only)**, styled mainly with **Tailwind CSS**, and uses **React-Bootstrap only for Modal, Offcanvas, Accordion and Toast**. There is no backend yet: products live in data files and the cart and wishlist are saved in the browser (localStorage).

---

## 1. Run it

You need [Node.js](https://nodejs.org) 18 or newer.

### Option A: use this folder (recommended)

```bash
cd luxury-storefront
npm install        # downloads every library listed in package.json
npm run dev        # starts the dev server, open the URL it prints (http://localhost:5173)
npm run build      # optional: production build into /dist
npm run preview    # optional: serve the production build locally
```

### Option B: recreate it from scratch

```bash
npm create vite@latest luxury-storefront -- --template react
cd luxury-storefront

# libraries used by the app
npm install react-router-dom framer-motion swiper lucide-react react-bootstrap bootstrap

# styling tools (Tailwind v3 + PostCSS, Sass for the Bootstrap partials)
npm install -D tailwindcss@3 postcss autoprefixer sass
```

Then copy these from this folder over the generated ones: `src/`, `public/`, `index.html`, `tailwind.config.js`, `postcss.config.js`, `vite.config.js`. Delete Vite's starter files `src/App.css` and `src/index.css` if they are still there, and run `npm run dev`.

> Versions this was built and tested with: React 18.3, React Router 6.30, Vite 5.4, Tailwind 3.4, Framer Motion 11, Swiper 11, React-Bootstrap 2.10 / Bootstrap 5.3, lucide-react 1.x. `package.json` pins compatible ranges.

---

## 2. The plan

1. **Data first.** Every product, collection, category, menu link, FAQ and store lives in `src/data/`. Components never hard-code catalogue content, so the site is easy to update or later connect to an API.
2. **Shared state with Context.** `CartContext` and `WishlistContext` hold the bag and the hearts for the whole app and save them with a custom `useLocalStorage` hook. `ToastContext` lets any component show a pop-up message.
3. **Small reusable components.** `ProductCard`, `ProductGrid`, `ProductSlider`, `PriceTag`, `SmartImage`, `SectionHeading` and friends are used across many pages.
4. **Pages are thin.** Each page reads the URL (React Router), picks data, and arranges components.
5. **Design system in one place.** Colours (charcoal, ivory, champagne gold), fonts (Cormorant Garamond for headings, Inter for body, Tenor Sans for the wordmark and hero, Great Vibes for the script collection names) and shadows are defined once in `tailwind.config.js`.
6. **Bootstrap without the clash.** Instead of the whole `bootstrap.min.css`, `src/styles/bootstrap-parts.scss` imports only the Sass partials for modal, offcanvas, accordion and toasts. Tailwind's `collapse` utility is blocked in `tailwind.config.js` because Bootstrap's Accordion uses a class with the same name.
7. **Couture-style header.** No navigation bar: a MENU button opens the slide-in `MenuDrawer`, the wordmark sits in the centre, and search, account, wishlist and cart (with counts) sit on the right. The home hero fades through 4 slides.

---

## 3. Folder structure

```
luxury-storefront/
├── index.html                  page shell, Google Fonts, mounts <div id="root">
├── package.json                scripts + library versions
├── vite.config.js              React plugin, quiet Bootstrap Sass, vendor chunks
├── tailwind.config.js          brand colours, fonts, animations (the design system)
├── postcss.config.js           runs Tailwind + Autoprefixer
├── public/
│   ├── favicon.svg
│   └── images/                 put your own photos here (see README inside)
└── src/
    ├── main.jsx                entry: CSS imports + Router + Context providers
    ├── App.jsx                 route table (which URL shows which page)
    ├── data/
    │   ├── products.js         ALL products + lookup helpers (getProductBySlug, ...)
    │   ├── collections.js      collections, categories, hero slides, tabs, banners, filters
    │   └── site.js             brand, contact, menus, footer, stores, FAQs, size guide
    ├── context/
    │   ├── CartContext.jsx     bag lines, totals, drawer open/close (saved to localStorage)
    │   ├── WishlistContext.jsx hearted products (saved to localStorage)
    │   └── ToastContext.jsx    showToast("...") from anywhere (React-Bootstrap Toast)
    ├── hooks/
    │   ├── useLocalStorage.js  useState that also saves to localStorage
    │   ├── useScrolled.js      true once the page is scrolled (transparent -> solid header)
    │   ├── useSimulatedLoading.js  short fake loading so skeletons show
    │   ├── useDebounce.js      waits for typing to pause (live search)
    │   └── useDocumentTitle.js sets the browser tab title per page
    ├── utils/
    │   ├── format.js           formatPrice, discountPercent, installmentAmount
    │   ├── images.js           unsplash() URL builder + placeholderImage() fallback
    │   ├── search.js           one search function for the overlay and Search page
    │   └── whatsapp.js         "Inquire on WhatsApp" link builder
    ├── components/
    │   ├── layout/             Layout, AnnouncementBar, Header, MenuDrawer, WhatsAppButton,
    │   │                       SearchOverlay, CartDrawer, AccountModal, Footer
    │   ├── home/               HeroSlider, NewArrivals, CategoryGrid, SaleSection,
    │   │                       CoutureBanner, SpottedSlider, InstagramGrid, NewsletterBand
    │   ├── product/            ImageGallery (zoom + fullscreen), ProductAccordion, SizeGuideModal
    │   ├── shop/               FilterPanel
    │   └── ui/                 ProductCard, ProductGrid, ProductSlider, ProductCardSkeleton,
    │                           PriceTag, SmartImage, SectionHeading, PageHeader (+ Breadcrumbs),
    │                           QuantityStepper, NewsletterForm, SocialIcons, Wordmark
    ├── pages/                  Home, Shop, Product, Cart, Wishlist, Search, About, Contact,
    │                           StoreLocator, Faq, Returns, TrackOrder, NotFound
    └── styles/
        ├── index.css           Tailwind layers + reusable classes (.btn-luxe, .eyebrow, ...)
        └── bootstrap-parts.scss only the Bootstrap CSS that Modal/Offcanvas/Accordion/Toast need
```

Every file starts with a comment block that explains its **purpose** and its **data flow**, so you can open any file and know where its data comes from and where it goes.

---

## 4. Pages and URLs

| URL | Page | What it does |
| --- | --- | --- |
| `/` | Home | Hero slider, New Arrivals tabs, categories, lawn sale, ZC Couture banner, ZC Spotted slider, Instagram grid, newsletter |
| `/collections/all` | Shop | Every product with filters, sort and Load more |
| `/collections/kehkashan` (or `wild-bloom`, `luxe-pret`, `sale`, `zc-couture`, `zc-spotted`) | Shop | One collection |
| `/collections/formals` (or `bridals`, `casual-pret`, `luxury-pret`, `semi-formals`, `unstitched`) | Shop | One category |
| `/products/:slug` e.g. `/products/masaya` | Product | Gallery with zoom, sizes, add to bag, wishlist, WhatsApp inquiry, accordion, related |
| `/cart` | Cart | Line items, quantities, totals, demo checkout |
| `/wishlist` | Wishlist | Saved products |
| `/search?q=silk` | Search | Results for a query |
| `/about`, `/contact`, `/store-locator`, `/faq`, `/returns`, `/track-order` | Info pages | Store locator has a live map; Track Order accepts `HA-10245`, `HA-10198`, `HA-10077` |
| anything else | NotFound | 404 |

---

## 5. How data flows (read this first)

```
data/products.js ──► pages & components import products and filter / sort / map them
        ▲
        │ getProductBySlug(slug)
        │
context/CartContext  stores only [{ slug, size, qty }] in localStorage
context/WishlistContext stores only [slug, slug, ...] in localStorage
        │
        └─► both join those slugs back to full products from data/products.js,
            so a price or photo changed in the data file updates everywhere.
```

* **Adding to bag:** `ProductCard` or `Product` page → `addItem(slug, size, qty)` → CartContext updates → the header badge, the CartDrawer and the Cart page all re-render with the new numbers.
* **Filtering the shop:** URL `:slug` → `findGroup(slug)` decides collection or category → base list → filters and sort held in `useState` → `useMemo` computes the visible list → `ProductGrid`.
* **Inquire on WhatsApp:** `utils/whatsapp.js` builds `https://api.whatsapp.com/send?phone=923201010550&text=Hey, I am interested in this <product-url>` (URL-encoded).

---

## 6. React hooks and array methods used (cheat sheet)

| Name | What it does | Where and why |
| --- | --- | --- |
| `useState` | Stores a value; changing it re-renders the component | Selected size, open menus, filters, form fields |
| `useEffect` | Runs code after render (side effects), with optional cleanup | Saving to localStorage, scroll listener, page title, timers |
| `useContext` | Reads the nearest Provider's shared value | `useCart()`, `useWishlist()`, `useToast()` wrap it |
| `useMemo` | Remembers a calculated result until its inputs change | Cart totals, filtered + sorted product lists, search results |
| `useCallback` | Remembers a function between renders | Cart and wishlist actions passed to many components |
| `useRef` | A box that survives re-renders without causing one | Focusing the search input, holding the Swiper instance, parallax target |
| `useParams` / `useSearchParams` / `useLocation` / `useNavigate` | React Router hooks for the URL | `:slug`, `?q=`, page transitions, navigating after search |
| `map()` | Makes a new array by transforming each item | Turning product objects into `<ProductCard />` elements |
| `filter()` | Keeps only items that pass a test | Products in a collection, applying shop filters, removing cart lines |
| `reduce()` | Combines an array into one value | Cart item count and subtotal, fabric counts for filters |
| `find()` | Returns the first matching item | Looking up a product by slug, a collection by slug |
| `some()` / `every()` / `includes()` | Yes/no checks on arrays | "Is this size in the filter?", "Does the product match every search word?" |
| `sort()` | Orders an array (we always sort a copy: `[...list].sort()`) | Newest / price low-high / high-low |

The comments in the code explain each use in place, right where it happens.

---

## 7. Images and branding

* The logo is a **text wordmark** (`components/ui/Wordmark.jsx`). The brand name comes from `data/site.js`.
* No photos or logos from the reference website are used.
* Product, hero and banner images are free **Unsplash** placeholder photos referenced by id in `src/data/products.js` and `src/data/collections.js` (Unsplash License, free for commercial use, no attribution required, though crediting photographers is appreciated).
* `SmartImage` shows a shimmering skeleton while a photo loads and swaps in an ivory and gold placeholder card if a photo cannot load, so the layout never breaks.
* To use your own photos, drop them in `public/images/` and replace the `unsplash('...')` call with the path, for example `'/images/products/masaya-1.jpg'`.

---

## 8. Good next steps

* Replace the placeholder photos with real campaign and product shots.
* Connect a backend (Shopify Storefront API, Firebase, or your own Node API) and swap `useSimulatedLoading` for real loading states.
* Add a real checkout and payment provider.
