// ---------------------------------------------------------------------------
// ProductCard.jsx
// The product tile used in every grid and slider.
//   - portrait image, zooms on hover and cross-fades to the 2nd photo
//   - fabric label above the name, name links to the product page
//   - category tag, price with struck-through old price on sale items
//   - size chips on casual pret and winter wear
//   - "Inquire on WhatsApp" instead of Add to Cart for items above Rs. 90,000
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useContent } from '../../context/ContentContext.jsx';
import { formatPrice, discountPercent } from '../../utils/format.js';
import { whatsappLink, isInquiryOnly } from '../../utils/whatsapp.js';
import { SIZE_CHIP_CATEGORIES } from '../../data/constants.js';
import Badge from '../ui/Badge.jsx';
import { HeartIcon, WhatsAppIcon } from '../ui/Icons.jsx';

export default function ProductCard({ product }) {
  const { whatsapp } = useContent('site'); // business WhatsApp number (Admin > Site content)
  const { has, toggle } = useWishlist();
  const { addItem } = useCart();

  const wished = has(product._id);
  const off = discountPercent(product.price, product.oldPrice);
  const inquiry = isInquiryOnly(product);
  const outOfStock = product.stock < 1;
  const categorySlug = product.category?.slug;
  const showSizeChips = SIZE_CHIP_CATEGORIES.includes(categorySlug) && product.sizes?.length > 0;
  // A single size (e.g. "Free Size" shawls) is chosen automatically
  const needsSize = product.sizes?.length > 1;
  const [first, second] = product.images;

  return (
    <article className="group flex h-full w-full flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-ivory-100 ring-1 ring-gold/30 transition group-hover:ring-gold">
        <Link to={`/product/${product.slug}`} aria-label={product.name}>
          <img
            src={first}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
          />
          {second && (
            <img
              src={second}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
          {off > 0 && <Badge tone="sale">-{off}%</Badge>}
          {product.isNewArrival && off === 0 && <Badge tone="maroon">New</Badge>}
          {outOfStock && <Badge tone="neutral">Sold out</Badge>}
        </div>

        {/* Wishlist heart */}
        <button
          onClick={() => toggle(product._id)}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wished}
          className="absolute right-2 top-2 rounded-full bg-ivory/90 p-2 text-ink transition hover:text-sale"
        >
          <HeartIcon className="h-4 w-4" filled={wished} />
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3 text-center">
        <p className="text-[10px] uppercase tracking-widest text-gold-600">{product.fabric}</p>
        <h3 className="mt-1 font-serif text-xl leading-snug text-maroon">
          <Link to={`/product/${product.slug}`} className="hover:text-gold">{product.name}</Link>
        </h3>
        {product.category?.name && (
          <p className="mt-0.5 text-[11px] uppercase tracking-wider text-ink-muted">{product.category.name}</p>
        )}

        <p className="mt-2 text-sm">
          <span className={off > 0 ? 'font-medium text-sale' : 'font-medium'}>{formatPrice(product.price)}</span>
          {off > 0 && <span className="ml-2 text-ink-muted line-through">{formatPrice(product.oldPrice)}</span>}
        </p>

        {showSizeChips && (
          <ul className="mt-2 flex flex-wrap justify-center gap-1" aria-label="Available sizes">
            {/* map: one small chip per available size */}
            {product.sizes.map((s) => (
              <li key={s} className="border border-ivory-200 px-1.5 py-0.5 text-[10px] text-ink-soft">{s}</li>
            ))}
          </ul>
        )}

        {/* mt-auto pushes the button to the bottom so every card in a row lines up */}
        <div className="mt-auto pt-3">
          {inquiry ? (
            <a
              href={whatsappLink(product, whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 border border-[#1F8A4C] px-3 py-2.5 text-[11px] font-medium uppercase tracking-widest text-[#1F8A4C] transition hover:bg-[#1F8A4C] hover:text-white"
            >
              <WhatsAppIcon className="h-4 w-4" /> Inquire on WhatsApp
            </a>
          ) : outOfStock ? (
            <span className="block border border-ivory-200 px-3 py-2.5 text-[11px] uppercase tracking-widest text-ink-muted">
              Sold out
            </span>
          ) : needsSize ? (
            <Link
              to={`/product/${product.slug}`}
              className="block border border-maroon px-3 py-2.5 text-[11px] font-medium uppercase tracking-widest text-maroon transition hover:bg-maroon hover:text-ivory"
            >
              Select size
            </Link>
          ) : (
            <button
              onClick={() => addItem(product, { quantity: 1, size: product.sizes?.[0] || '' })}
              className="block w-full border border-maroon px-3 py-2.5 text-[11px] font-medium uppercase tracking-widest text-maroon transition hover:bg-maroon hover:text-ivory"
            >
              Add to cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
