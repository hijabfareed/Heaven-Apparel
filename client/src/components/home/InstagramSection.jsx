// ---------------------------------------------------------------------------
// InstagramSection.jsx
// Instagram-style grid of square tiles linking to the brand profile.
// (Static placeholder photos; a live feed would need the Instagram API.)
// ---------------------------------------------------------------------------
import { instagramHandle, instagramTiles, socialLinks } from '../../data/site.js';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Reveal from '../product/Reveal.jsx';

export default function InstagramSection() {
  const profile = socialLinks.find((s) => s.label === 'Instagram')?.href;
  return (
    <Reveal className="py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Join the family" title="Follow Us" subtitle={`${instagramHandle} on Instagram`} />
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3 lg:grid-cols-6">
          {instagramTiles.map((src) => (
            <a key={src} href={profile} target="_blank" rel="noreferrer" className="group relative block aspect-square overflow-hidden bg-ivory-100">
              <img src={src} alt="Heaven Apparel on Instagram" loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-110" />
              <span className="absolute inset-0 bg-maroon/0 transition group-hover:bg-maroon/30" />
            </a>
          ))}
        </div>
      </Container>
    </Reveal>
  );
}
