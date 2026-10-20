// ---------------------------------------------------------------------------
// InstagramSection.jsx
// "Follow Us" feed: four portrait tiles (so whole dresses are visible, not just
// a square crop) that show an Instagram glyph on hover, the handle as a link
// under the heading, and a clear "Follow" button below. Photos are placeholder
// product shots; a live feed would need the Instagram API.
// ---------------------------------------------------------------------------
import { instagramHandle, instagramTiles, socialLinks } from '../../data/site.js';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { InstagramIcon } from '../ui/Icons.jsx';
import Reveal from '../product/Reveal.jsx';

export default function InstagramSection() {
  const profile = socialLinks.find((s) => s.label === 'Instagram')?.href;

  return (
    // small bottom padding: the newsletter card below brings its own top space
    <Reveal className="pb-4 pt-16 sm:pb-8 sm:pt-24">
      <Container>
        <SectionHeading eyebrow="Join the family" title="Follow Us" />
        {/* handle as a link, replacing the old tiny subtitle */}
        <a
          href={profile}
          target="_blank"
          rel="noreferrer"
          className="-mt-5 mb-9 flex items-center justify-center gap-2 text-sm tracking-wide text-ink-soft transition-colors hover:text-maroon sm:-mt-6"
        >
          <InstagramIcon className="h-4 w-4" /> {instagramHandle}
        </a>

        <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
          {/* instagramTiles.map: one portrait tile per photo */}
          {instagramTiles.map((src) => (
            <a
              key={src}
              href={profile}
              target="_blank"
              rel="noreferrer"
              aria-label="Open Heaven Apparel on Instagram"
              className="group relative block aspect-[4/5] overflow-hidden bg-ivory-100 ring-1 ring-gold/30"
            >
              <img
                src={src}
                alt="Heaven Apparel on Instagram"
                loading="lazy"
                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
              />
              {/* hover overlay with the Instagram glyph */}
              <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition duration-300 group-hover:bg-black/35 group-hover:opacity-100">
                <InstagramIcon className="h-8 w-8" />
              </span>
            </a>
          ))}
        </div>

        <div className="mt-9 text-center">
          <a
            href={profile}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border border-maroon px-8 py-3.5 text-xs font-medium uppercase tracking-[0.25em] text-maroon transition-colors hover:bg-maroon hover:text-ivory"
          >
            <InstagramIcon className="h-4 w-4" /> Follow on Instagram
          </a>
        </div>
      </Container>
    </Reveal>
  );
}
