// ---------------------------------------------------------------------------
// ProductDetail.jsx  (route: /product/:slug)
// Image gallery with thumbnails, price, colour + size selectors, quantity,
// Add to Cart (or "Inquire on WhatsApp" for pieces above Rs. 90,000), wishlist
// heart, info tabs and related products.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProduct, fetchRelated } from '../services/productService.js';
import Reviews from '../components/product/Reviews.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { COLOR_HEX } from '../data/constants.js';
import { useContent } from '../context/ContentContext.jsx';
import { formatPrice, discountPercent } from '../utils/format.js';
import { whatsappLink, isInquiryOnly } from '../utils/whatsapp.js';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { HeartIcon, WhatsAppIcon } from '../components/ui/Icons.jsx';
import ProductSlider from '../components/product/ProductSlider.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';

const TABS = ['Description', 'Fabric and Care', 'Shipping and Returns'];

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();

  const { data: product, loading, error } = useFetch(() => fetchProduct(slug), [slug]);
  const related = useFetch(() => fetchRelated(slug), [slug]);

  // useState: user selections on this page
  const [imageIndex, setImageIndex] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState(TABS[0]);
  // fabric notes, shipping and returns text and the WhatsApp number are editable in Admin > Site content
  const fabrics = useContent('fabricCare');
  const shipping = useContent('shipping');
  const returns = useContent('returns');
  const { whatsapp } = useContent('site');
  const [justAdded, setJustAdded] = useState(false);
  const [message, setMessage] = useState('');

  // useEffect: when a different product loads, reset selections (auto-select a
  // single size such as "Free Size" and a single colour)
  useEffect(() => {
    if (!product) return;
    setImageIndex(0);
    setSize(product.sizes.length === 1 ? product.sizes[0] : '');
    setColor(product.colors.length === 1 ? product.colors[0] : '');
    setQuantity(1);
    setMessage('');
    document.title = `${product.name} | Heaven Apparel`;
  }, [product]);

  if (loading) {
    return (
      <Container className="grid gap-10 py-10 md:grid-cols-2">
        <Skeleton className="aspect-[3/4] w-full" />
        <div className="space-y-4"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-10 w-2/3" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-40 w-full" /></div>
      </Container>
    );
  }
  if (error || !product) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-2xl uppercase tracking-luxe">Product not found</h1>
        <p className="mt-3 text-ink-soft">{error || 'This piece is no longer available.'}</p>
        <div className="mt-6"><Button to="/category/new-arrivals">Continue shopping</Button></div>
      </Container>
    );
  }

  const off = discountPercent(product.price, product.oldPrice);
  const inquiry = isInquiryOnly(product);
  const outOfStock = product.stock < 1;
  const needsSize = product.sizes.length > 0;
  const fabricNote = fabrics.items.find((f) => f.fabric === product.fabric);
  const care = fabricNote ? { feel: fabricNote.feel, care: fabricNote.care } : { feel: fabrics.defaultFeel, care: fabrics.defaultCare };
  const maxQty = Math.max(1, Math.min(10, product.stock));
  const wished = has(product._id);

  const onAdd = async () => {
    if (needsSize && !size) {
      setMessage('Please select a size');
      return;
    }
    setMessage('');
    // addItem never throws: it resolves to { ok, message }
    const result = await addItem(product, { size, color, quantity });
    if (result.ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } else {
      setMessage(result.message || 'Could not add to cart');
    }
  };

  return (
    <>
      <Container className="py-8 sm:py-12">
        <p className="mb-6 text-[11px] uppercase tracking-widest text-ink-muted">
          <Link to="/" className="hover:text-gold">Home</Link> /{' '}
          <Link to={`/category/${product.category?.slug}`} className="hover:text-gold">{product.category?.name}</Link> / {product.name}
        </p>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
          {/* ---- Gallery ---- */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            {/* thumbnails only when the product has more than one photo (a single photo is shown once, large) */}
            {product.images.length > 1 && (
              <div className="flex gap-2 sm:flex-col">
                {/* map: one thumbnail button per image */}
                {product.images.map((src, i) => (
                  <button
                    key={src + i}
                    onClick={() => setImageIndex(i)}
                    aria-label={`View image ${i + 1}`}
                    className={`h-20 w-16 shrink-0 overflow-hidden border-2 ${i === imageIndex ? 'border-gold' : 'border-transparent'}`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover object-top" />
                  </button>
                ))}
              </div>
            )}
            <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-ivory-100">
              <img
                src={product.images[imageIndex]}
                alt={product.name}
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute left-3 top-3 flex flex-col gap-1">
                {off > 0 && <Badge tone="sale">-{off}%</Badge>}
                {product.isNewArrival && <Badge tone="maroon">New</Badge>}
              </div>
            </div>
          </div>

          {/* ---- Details ---- */}
          <div>
            <p className="text-xs uppercase tracking-widest text-gold-600">{product.fabric}</p>
            <h1 className="mt-2 text-3xl sm:text-4xl">{product.name}</h1>
            <p className="mt-4 text-xl">
              <span className={off > 0 ? 'text-sale' : ''}>{formatPrice(product.price)}</span>
              {off > 0 && <span className="ml-3 text-base text-ink-muted line-through">{formatPrice(product.oldPrice)}</span>}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">{product.description}</p>

            {/* Colour */}
            {product.colors.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest">
                  Colour{color && <span className="ml-2 font-normal normal-case text-ink-soft">{color}</span>}
                </p>
                <div className="flex gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      title={c}
                      aria-label={c}
                      aria-pressed={color === c}
                      onClick={() => setColor(c)}
                      className={`h-8 w-8 rounded-full border-2 ${color === c ? 'border-gold ring-2 ring-gold/40' : 'border-ivory-200'}`}
                      style={{ backgroundColor: COLOR_HEX[c] || '#ccc' }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            {needsSize && (
              <div className="mt-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      className={`min-w-12 border px-4 py-2.5 text-sm transition-colors ${
                        size === s ? 'border-maroon bg-maroon text-ivory' : 'border-ivory-200 bg-white hover:border-maroon'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-8">
              {inquiry ? (
                <>
                  <a
                    href={whatsappLink(product, whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 bg-[#1F8A4C] px-6 py-4 text-sm font-medium uppercase tracking-widest text-white hover:bg-[#17703c]"
                  >
                    <WhatsAppIcon className="h-5 w-5" /> Inquire on WhatsApp
                  </a>
                  <p className="mt-3 text-xs text-ink-soft">
                    This couture piece is made to order. Message us for sizing, availability and delivery.
                  </p>
                </>
              ) : outOfStock ? (
                <Button fullWidth size="lg" disabled>Sold out</Button>
              ) : (
                <div className="flex gap-3">
                  <div className="flex items-center border border-ivory-200 bg-white">
                    <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="h-full px-4 text-lg hover:text-gold">-</button>
                    <span className="w-8 text-center text-sm" aria-live="polite">{quantity}</span>
                    <button onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} aria-label="Increase quantity" className="h-full px-4 text-lg hover:text-gold">+</button>
                  </div>
                  <Button onClick={onAdd} fullWidth size="lg">{justAdded ? 'Added to cart' : 'Add to cart'}</Button>
                </div>
              )}
              {message && <p className="mt-2 text-sm text-sale" role="alert">{message}</p>}
              {!inquiry && !outOfStock && product.stock <= 5 && (
                <p className="mt-2 text-xs text-sale">Only {product.stock} left in stock</p>
              )}
            </div>

            <button
              onClick={() => toggle(product._id)}
              aria-pressed={wished}
              className="mt-5 flex items-center gap-2 text-xs uppercase tracking-widest hover:text-gold"
            >
              <HeartIcon className="h-4 w-4" filled={wished} /> {wished ? 'In your wishlist' : 'Add to wishlist'}
            </button>

            {/* ---- Info tabs ---- */}
            <div className="mt-10">
              <div className="flex gap-5 overflow-x-auto border-b border-ivory-200" role="tablist">
                {TABS.map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={`shrink-0 border-b-2 pb-3 text-xs font-medium uppercase tracking-widest ${
                      tab === t ? 'border-gold text-gold' : 'border-transparent text-ink-soft hover:text-ink'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="py-5 text-sm leading-relaxed text-ink-soft" role="tabpanel">
                {tab === 'Description' && <p>{product.description}</p>}
                {tab === 'Fabric and Care' && (
                  <ul className="list-disc space-y-2 pl-5">
                    <li><strong className="font-medium text-ink">Fabric:</strong> {product.fabric}. {care.feel}</li>
                    <li><strong className="font-medium text-ink">Care:</strong> {care.care}</li>
                  </ul>
                )}
                {tab === 'Shipping and Returns' && (
                  <div className="space-y-4">
                    <ul className="list-disc space-y-2 pl-5">{shipping.lines.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}</ul>
                    <ul className="list-disc space-y-2 pl-5">{returns.lines.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}</ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* ---- Reviews ---- */}
      <section className="py-14">
        <Container>
          <Reviews productId={product._id} />
        </Container>
      </section>

      {/* ---- Related ---- */}
      <section className="bg-ivory-100 py-14">
        <Container>
          <SectionHeading title="You may also like" />
          <ProductSlider products={related.data} loading={related.loading} error={related.error} />
        </Container>
      </section>
    </>
  );
}
