// ---------------------------------------------------------------------------
// Wishlist.jsx  (/wishlist)
// The pieces the shopper saved, shown as the usual product cards. The heart on
// a card removes it from this page too. Products are loaded one by one from
// the product API; a product that is no longer in the shop is skipped.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext.jsx';
import { fetchProduct } from '../services/productService.js';
import Container from '../components/ui/Container.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import { ProductCardSkeleton } from '../components/ui/Skeleton.jsx';

export default function Wishlist() {
  const { ids } = useWishlist();

  // useRef: products already fetched, by id (null = not in the shop any more).
  // Kept in a ref so removing one heart does not refetch the rest.
  const cache = useRef(new Map());
  // useState: only used to re-render when newly fetched products arrive
  const [, setArrived] = useState(0);

  // useEffect: fetch the products we do not have yet
  useEffect(() => {
    let active = true;
    const missing = ids.filter((id) => !cache.current.has(id));
    if (!missing.length) return undefined;

    Promise.allSettled(missing.map((id) => fetchProduct(id))).then((results) => {
      results.forEach((r, i) => cache.current.set(missing[i], r.status === 'fulfilled' ? r.value : null));
      if (active) setArrived((n) => n + 1);
    });
    return () => {
      active = false;
    };
  }, [ids]);

  const loading = ids.some((id) => !cache.current.has(id));
  const products = ids.map((id) => cache.current.get(id)).filter(Boolean);

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="text-center text-3xl uppercase tracking-luxe">Wishlist</h1>
      <span className="gold-rule" />

      {ids.length === 0 ? (
        <div className="mt-14 text-center">
          <p className="text-ink-soft">You have not saved any pieces yet.</p>
          <Link to="/" className="mt-6 inline-block text-xs uppercase tracking-widest text-maroon underline underline-offset-4">
            Continue shopping
          </Link>
        </div>
      ) : loading && products.length === 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3">
          {Array.from({ length: Math.min(ids.length, 6) }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          <p className="mt-8 text-center text-sm text-ink-soft">
            {products.length} saved {products.length === 1 ? 'piece' : 'pieces'}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </>
      )}
    </Container>
  );
}
