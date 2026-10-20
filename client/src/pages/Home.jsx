// ---------------------------------------------------------------------------
// Home.jsx
// The landing page. Each section is its own component; products and
// categories are loaded from the API inside those components.
// Backgrounds alternate (cream, blush dots, maroon lattice) so the page has
// rhythm: hero, trust strip, new arrivals, categories, sale, promo banner,
// featured, best sellers, Instagram, newsletter.
// ---------------------------------------------------------------------------
import HeroBanner from '../components/home/HeroBanner.jsx';
import FeaturesStrip from '../components/home/FeaturesStrip.jsx';
import NewArrivalsTabs from '../components/home/NewArrivalsTabs.jsx';
import CategoryGrid from '../components/home/CategoryGrid.jsx';
import ProductSection from '../components/home/ProductSection.jsx';
import SaleSection from '../components/home/SaleSection.jsx';
import PromoBanner from '../components/home/PromoBanner.jsx';
import InstagramSection from '../components/home/InstagramSection.jsx';
import NewsletterSection from '../components/home/NewsletterSection.jsx';

export default function Home() {
  return (
    <>
      <HeroBanner />
      <FeaturesStrip />
      <NewArrivalsTabs />
      <CategoryGrid />
      <SaleSection />
      <PromoBanner />
      <ProductSection
        eyebrow="Customer favourites"
        title="Spotted"
        subtitle="Pieces our customers love to wear"
        query={{ featured: true }}
        linkTo="/category/new-arrivals"
      />
      <ProductSection eyebrow="Most loved" title="Best Sellers" query={{ bestSeller: true }} className="bg-blush-dots" />
      <InstagramSection />
      <NewsletterSection />
    </>
  );
}
