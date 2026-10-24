// ---------------------------------------------------------------------------
// NewArrivalsTabs.jsx
// "NEW ARRIVALS" section: one tab per seasonal collection. Choosing a tab
// loads that collection's products flagged "new arrival" from the API into a slider.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { useContent, useCollections } from '../../context/ContentContext.jsx';
import { fetchProducts } from '../../services/productService.js';
import useFetch from '../../hooks/useFetch.js';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import ProductSlider from '../product/ProductSlider.jsx';
import Reveal from '../product/Reveal.jsx';

export default function NewArrivalsTabs() {
  // heading words and collection names are editable in Admin > Site content
  const heading = useContent('newArrivals');
  const { list: collections } = useCollections();
  // useState: slug of the selected collection tab
  const [active, setActive] = useState(collections[0].slug);

  // useFetch: reloads whenever the active tab changes
  const { data, loading, error } = useFetch(
    () => fetchProducts({ collection: active, newArrival: true, limit: 8, sort: 'newest' }),
    [active]
  );

  return (
    <Reveal className="py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow={heading.eyebrow} title={heading.title} linkTo={`/collection/${active}`} />

        {/* Tabs: horizontally scrollable on small screens */}
        <div className="mb-8 flex justify-start gap-6 overflow-x-auto sm:justify-center" role="tablist">
          {collections.map((c) => (
            <button
              key={c.slug}
              role="tab"
              aria-selected={active === c.slug}
              onClick={() => setActive(c.slug)}
              className={`shrink-0 border-b-2 pb-1 text-xs font-medium uppercase tracking-widest transition-colors ${
                active === c.slug ? 'border-gold text-gold' : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <ProductSlider products={data?.products} loading={loading} error={error} emptyText="New pieces arriving soon." />
      </Container>
    </Reveal>
  );
}
