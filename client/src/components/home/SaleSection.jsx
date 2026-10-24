// ---------------------------------------------------------------------------
// SaleSection.jsx
// Home-page Sale block. On large screens it is two columns: a tall arch-shaped
// maroon banner (the headline, the biggest discount and a "Shop the Sale"
// button) next to a slider of the discounted pieces. On phones the banner sits
// on top of the slider. The biggest discount is worked out from the products.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { fetchProducts } from '../../services/productService.js';
import useFetch from '../../hooks/useFetch.js';
import { discountPercent } from '../../utils/format.js';
import { useContent } from '../../context/ContentContext.jsx';
import Container from '../ui/Container.jsx';
import ProductSlider from '../product/ProductSlider.jsx';
import Reveal from '../product/Reveal.jsx';

// Three cards visible on desktop (the banner takes the first column)
const SALE_SLIDE = 'flex w-[62%] shrink-0 sm:w-[36%] lg:w-[31.8%]';

export default function SaleSection() {
  const sale = useContent('sale'); // the words are editable in Admin > Site content
  const { data, loading, error } = useFetch(() => fetchProducts({ onSale: true, limit: 8 }), []);
  const products = data?.products;

  // Math.max over every product's discount % ("Up to 26% off"); 0 while loading
  const maxOff = products?.length
    ? Math.max(...products.map((p) => discountPercent(p.price, p.oldPrice)))
    : 0;

  return (
    <Reveal className="py-16 sm:py-24">
      <Container>
        <div className="grid items-stretch gap-8 lg:grid-cols-[330px_1fr] lg:gap-10">
          {/* ---- Banner (arch) ---- */}
          <Link
            to="/category/sale"
            className="arch bg-jaali group relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden px-8 py-14 text-center text-ivory shadow-soft ring-1 ring-gold/70 lg:min-h-[480px]"
          >
            {/* thin inner gold frame that follows the arch */}
            <span className="arch pointer-events-none absolute inset-3 border border-gold-400/50" />

            <p className="font-script text-4xl leading-none text-gold-400 sm:text-5xl">{sale.script}</p>
            <h2 className="mt-3 font-hero text-6xl uppercase leading-none tracking-[0.08em] sm:text-7xl">{sale.title}</h2>
            <span className="gold-rule" />
            {maxOff > 0 && (
              <p className="mt-5 font-logo text-sm uppercase tracking-[0.3em] text-gold-400">Up to {maxOff}% off</p>
            )}
            <p className="mt-3 max-w-[220px] text-sm leading-relaxed text-ivory/85">
              {sale.text}
            </p>
            <span className="mt-7 inline-block border border-ivory px-7 py-3 text-xs font-medium uppercase tracking-[0.25em] transition-colors group-hover:bg-ivory group-hover:text-maroon">
              {sale.buttonLabel}
            </span>
          </Link>

          {/* ---- Discounted products ---- */}
          <div className="min-w-0 self-center">
            <ProductSlider
              products={products}
              loading={loading}
              error={error}
              slideClass={SALE_SLIDE}
              emptyText={sale.emptyText}
            />
          </div>
        </div>
      </Container>
    </Reveal>
  );
}
