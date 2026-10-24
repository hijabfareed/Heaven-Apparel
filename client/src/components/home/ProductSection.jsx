// ---------------------------------------------------------------------------
// ProductSection.jsx
// A titled home-page section that loads products with the given query
// (e.g. { onSale: true } or { featured: true }) and shows them in a slider.
// Reused for Sale, Featured and Best Sellers so the page stays DRY.
// ---------------------------------------------------------------------------
import { fetchProducts } from '../../services/productService.js';
import useFetch from '../../hooks/useFetch.js';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import ProductSlider from '../product/ProductSlider.jsx';
import Reveal from '../product/Reveal.jsx';

export default function ProductSection({ title, eyebrow, subtitle, query, linkTo, className = '' }) {
  // The query object is turned into a string so useFetch only re-runs when its CONTENT changes
  const { data, loading, error } = useFetch(() => fetchProducts({ limit: 8, ...query }), [JSON.stringify(query)]);

  return (
    <Reveal className={`py-16 sm:py-24 ${className}`}>
      <Container>
        <SectionHeading title={title} eyebrow={eyebrow} subtitle={subtitle} linkTo={linkTo} />
        <ProductSlider products={data?.products} loading={loading} error={error} />
      </Container>
    </Reveal>
  );
}
