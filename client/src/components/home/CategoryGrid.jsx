// ---------------------------------------------------------------------------
// CategoryGrid.jsx
// Large image tiles for the shop categories with a title and "View All".
// Categories come from the API (name, slug, image). Sale has its own section
// on the home page, so it is left out of this grid.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { fetchCategories } from '../../services/productService.js';
import useFetch from '../../hooks/useFetch.js';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';
import Reveal from '../product/Reveal.jsx';

export default function CategoryGrid() {
  const { data: categories, loading } = useFetch(fetchCategories, []);
  // filter: keep every category except "sale"
  const tiles = (categories || []).filter((c) => c.slug !== 'sale');

  return (
    <Reveal className="bg-ivory-100 py-14 sm:py-20">
      <Container>
        <SectionHeading title="Shop by Category" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[4/5]" />)
            : tiles.map((c) => (
                <Link key={c._id} to={`/category/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-ivory-200">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-center text-white sm:p-6">
                    <h3 className="font-serif text-lg uppercase tracking-luxe sm:text-2xl">{c.name}</h3>
                    <span className="mt-2 inline-block border-b border-gold-400 pb-0.5 text-[11px] uppercase tracking-widest">
                      View All
                    </span>
                  </div>
                </Link>
              ))}
        </div>
      </Container>
    </Reveal>
  );
}
