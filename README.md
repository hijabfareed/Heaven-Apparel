# Heaven Apparel: women's fabric and clothing store (React frontend)

A responsive e-commerce frontend built with React, Vite and React Router. No backend yet: products live in one data file and the cart is saved in the browser.

## Run it

```bash
npm install
npm run dev      # development server with live reload
npm run build    # production build into /dist
```

## Folder map and what each part is for

```
src/
  data/
    products.js    ALL products, categories, fabrics, colours (single source of truth)
    site.js        brand name, contact details, delivery rules, navigation, hero bolts
  context/
    StoreContext.jsx   cart + wishlist state shared by the whole app
  components/      reusable pieces (used on more than one page)
    FabricSwatch   draws each product's textile as SVG from its data
    ProductCard, Header, SearchPanel, CartDrawer, FreeShipBar,
    QuantityStepper, BoltHero, FabricGuide, SaleTags, Footer,
    NewInTabs (home category tabs), SizeChart (size chart modal)
  pages/           one file per URL
    Home  /            Shop  /shop        Product  /product/:id
    Checkout  /checkout   Contact  /contact   NotFound  *
  utils/           small helpers (money formatting, colour maths)
  styles/global.css   design tokens + all styles
```

## How data flows (read this first)

1. **`products.js`** holds one compact row per product. A `build()` function turns each row into a full object (name, sale price, parts, SKU).
2. **Pages never hard-code products.** `Home`, `Shop`, `Product` import `products` and `.map()` over it to render `ProductCard`s.
3. **Filters live in the URL.** `Shop.jsx` reads `?cat=pret&sort=new` with `useSearchParams`, filters and sorts the list, and renders it. Clicking a filter updates the URL, which re-renders the page. Header links are just URLs. Filtered views can be bookmarked and the Back button works.
4. **Cart and wishlist live in `StoreContext`.** "Add to bag" calls `addToCart(id)`. The Header badge, the drawer and the checkout all read the same state through `useStore()`, so they update together. `useEffect` saves state to `localStorage` so a refresh keeps it.
5. **The cart stores only `{ id, qty, size? }`.** Stitched pieces in two sizes are two lines. Names and prices are looked up from `products.js` each render, so a price change can never leave a stale cart.

## Common changes

| I want to... | Edit |
| --- | --- |
| Add or change a product | add a row to `rows` in `src/data/products.js` |
| Change brand, phone, email, delivery rules | `src/data/site.js` |
| Change colours or fonts | the `:root` variables at the top of `global.css` |
| Use real photos | in `ProductCard.jsx` and `Product.jsx`, replace `<FabricSwatch />` with an `<img>` |
| Connect a real backend | replace the `rows` array with a `fetch()`; replace the body of `handleSubmit` in `Checkout.jsx` with a POST to the order API |

## Placeholders to replace before showing a client

- Brand name "Heaven Apparel", WhatsApp number, email and hours (`site.js`)
- All products, prices and discounts are sample data
- Delivery time and exchange policy text on the Contact page are marked as placeholders
- Checkout does not send the order anywhere yet

## What is in it, beyond a basic store

- Hero of five fabric bolts that unroll on hover, focus or tap
- Procedural fabric drawings (print, embroidery band, pieces of the suit), so the store looks finished without photos
- "New this season" tabs per category (keyboard arrow keys work)
- Size picker and size chart for stitched pieces; the cart keeps one line per size
- Live search with suggestions
- Shop filters (category, fabric, work, pieces, price, sale) and five sort orders, all stored in the URL, with removable filter chips and a "Show more" step of 12
- Wishlist, cart drawer with a free-delivery progress bar, validated checkout with cash on delivery
- Fabric guide for unstitched buyers, and sale levels as hanging price tags
- Keyboard accessible, visible focus, reduced-motion respected, responsive down to 360px
