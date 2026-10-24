// ---------------------------------------------------------------------------
// CategoryGrid.jsx
// Category tiles shaped like arches (a nod to Mughal architecture) with the
// title and "View All" underneath. Categories come from the API (name, slug,
// image). Sale has its own section on the home page, so it is left out here, and
// sub-categories (e.g. Winter Essentials) are left out too: they only appear on their
// parent's page and in the menu. That leaves 6 tiles: 3 on top and 3 below.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { fetchCategories } from '../../services/productService.js';
import { useContent } from '../../context/ContentContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';
import Reveal from '../product/Reveal.jsx';

export default function CategoryGrid() {
  const heading = useContent('categories'); // editable in Admin > Site content
  const { data: categories, loading } = useFetch(fetchCategories, []);
  // filter: keep the top-level categories, except "sale" (sub-categories have a parent)
  const tiles = (categories || []).filter((c) => c.slug !== 'sale' && !c.parent);

  return (
    <Reveal className="bg-sand-dots py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow={heading.eyebrow} title={heading.title} subtitle={heading.subtitle} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="arch aspect-[3/4]" />)
            : tiles.map((c) => (
                <Link key={c._id} to={`/category/${c.slug}`} className="group block text-center">
                  {/* Gold outline offset behind the arch gives a framed look */}
                  <div className="arch relative aspect-[3/4] overflow-hidden border-4 border-ivory bg-ivory-200 shadow-soft ring-1 ring-gold/60">
                    <img
                      src={c.image}
                      alt={c.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-maroon-700/40 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg uppercase tracking-luxe text-maroon sm:text-2xl">{c.name}</h3>
                  <span className="mt-1 inline-block border-b border-gold pb-0.5 text-[11px] uppercase tracking-widest text-ink-soft group-hover:text-gold">
                    View All
                  </span>
                </Link>
              ))}
        </div>
      </Container>
    </Reveal>
  );
}
