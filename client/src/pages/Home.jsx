// ---------------------------------------------------------------------------
// Home.jsx
// The landing page. Each section is its own component; products and
// categories are loaded from the API inside those components.
// Backgrounds alternate (cream, blush dots, maroon lattice) so the page has
// rhythm: hero, trust strip, new arrivals, categories, sale, promo banner,
// featured, best sellers, Instagram, newsletter.
// ---------------------------------------------------------------------------
import { useContent } from '../context/ContentContext.jsx';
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
  // the section headings are editable in Admin > Site content
  const spotted = useContent('spotted');
  const bestSellers = useContent('bestSellers');
  return (
    <>
      <HeroBanner />
      <FeaturesStrip />
      <NewArrivalsTabs />
      <CategoryGrid />
      <SaleSection />
      <PromoBanner />
      <ProductSection
        eyebrow={spotted.eyebrow}
        title={spotted.title}
        subtitle={spotted.subtitle}
        query={{ featured: true }}
        linkTo={spotted.linkTo}
      />
      <ProductSection eyebrow={bestSellers.eyebrow} title={bestSellers.title} query={{ bestSeller: true }} className="bg-sand-dots" />
      <InstagramSection />
      <NewsletterSection />
    </>
  );
}
