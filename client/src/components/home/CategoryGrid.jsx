// ---------------------------------------------------------------------------
// CategoryGrid.jsx
// Category tiles shaped like arches (a nod to Mughal architecture) with the
// title and "View All" underneath. Categories come from the API (name, slug,
// image). Sale has its own section on the home page, so it is left out here.
// The tiles wrap and centre, so a short last row stays centred (10 categories:
// 2 per row on phones, 3 on tablets, 5 on large screens). Each tile has its own
// photo that is used nowhere else on the site.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { fetchCategories } from '../../services/productService.js';
import useFetch from '../../hooks/useFetch.js';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';
import Reveal from '../product/Reveal.jsx';

// Tile widths (gaps taken into account): 2 per row, then 3, then 5
const TILE_WIDTH = 'w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-1rem)] lg:w-[calc(20%-1.2rem)]';

export default function CategoryGrid() {
  const { data: categories, loading } = useFetch(fetchCategories, []);
  // filter: keep every category except "sale"
  const tiles = (categories || []).filter((c) => c.slug !== 'sale');

  return (
    <Reveal className="bg-sand-dots py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Explore" title="Shop by Category" subtitle="From everyday lawn to wedding couture, find your occasion." />
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-10 sm:gap-x-6 lg:gap-x-6">
          {loading
            ? Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className={`arch aspect-[3/4] ${TILE_WIDTH}`} />)
            : tiles.map((c) => (
                <Link key={c._id} to={`/category/${c.slug}`} className={`group block text-center ${TILE_WIDTH}`}>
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
                  <h3 className="mt-4 font-serif text-base uppercase tracking-luxe text-maroon sm:text-lg lg:text-xl">{c.name}</h3>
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
