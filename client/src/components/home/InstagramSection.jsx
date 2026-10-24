// ---------------------------------------------------------------------------
// InstagramSection.jsx
// "Follow Us" as an editorial split: on the left a short invitation with the
// handle and a Follow button, on the right a staggered collage of photos in
// white gallery frames (three columns of two, the middle column dropped lower).
// On phones the text sits on top and the collage shows two columns. The photos
// (public/assets/instagram) are stand-ins used nowhere else on the site; a live
// feed would need the Instagram API.
// ---------------------------------------------------------------------------
import { useContent } from '../../context/ContentContext.jsx';
import Container from '../ui/Container.jsx';
import { InstagramIcon } from '../ui/Icons.jsx';
import Reveal from '../product/Reveal.jsx';

// Shape of the two tiles in each column (alternating keeps the collage lively)
const COLUMN_SHAPES = [
  ['aspect-[4/5]', 'aspect-square'],
  ['aspect-square', 'aspect-[4/5]'],
  ['aspect-[4/5]', 'aspect-square'],
];

export default function InstagramSection() {
  // words and photos are editable in Admin > Site content; the handle and link are part of the brand details there
  const insta = useContent('instagram');
  const { instagramUrl: profile, instagramHandle } = useContent('site');
  // Split the flat photo list into columns of two: [[0,1],[2,3],[4,5]]
  const columns = [0, 1, 2].map((c) => insta.photos.slice(c * 2, c * 2 + 2));

  return (
    <Reveal className="relative overflow-hidden py-16 sm:py-24">
      {/* soft blush glow behind the text, purely decorative */}
      <span className="pointer-events-none absolute -left-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-blush/60 blur-3xl" />

      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          {/* ---------- Text side ---------- */}
          <div className="relative text-center lg:text-left">
            <p className="font-script text-3xl leading-none text-gold sm:text-4xl">{insta.eyebrow}</p>
            <h2 className="mt-2 text-3xl font-medium uppercase tracking-luxe text-maroon sm:text-4xl">{insta.title}</h2>
            <span className="gold-rule lg:!ml-0" />

            <a
              href={profile}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center gap-3 text-lg font-medium tracking-wide text-maroon transition-colors hover:text-gold-600"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 bg-ivory-100">
                <InstagramIcon className="h-5 w-5" />
              </span>
              {instagramHandle}
            </a>

            <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-ink-soft sm:text-base lg:mx-0">
              {insta.text}
            </p>

            <a
              href={profile}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-2 border border-maroon px-7 py-4 text-xs font-medium uppercase tracking-[0.2em] text-maroon transition-colors hover:bg-maroon hover:text-ivory"
            >
              {insta.buttonLabel}
            </a>
          </div>

          {/* ---------- Photo collage ---------- */}
          <div className="relative">
            {/* thin gold ring peeking out behind the photos */}
            <span className="pointer-events-none absolute -right-6 -top-8 hidden h-56 w-56 rounded-full border border-gold/40 sm:block" />

            <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {/* columns.map: each column is a vertical stack of two framed photos */}
              {columns.map((col, c) => (
                <div
                  key={c}
                  className={`flex flex-col gap-3 sm:gap-4 ${c === 1 ? 'mt-8 sm:mt-12' : ''} ${c === 2 ? 'hidden sm:flex' : ''}`}
                >
                  {/* col.map: the two photos of this column */}
                  {col.map((tile, r) => (
                    <a
                      key={tile.src}
                      href={profile}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open Heaven Apparel on Instagram"
                      className="group block bg-white p-1.5 shadow-[0_14px_30px_-18px_rgba(74,16,25,0.55)] sm:p-2"
                    >
                      <div className={`relative overflow-hidden bg-ivory-100 ${COLUMN_SHAPES[c][r]}`}>
                        <img
                          src={tile.src}
                          alt={tile.alt || ''}
                          loading="lazy"
                          style={{ objectPosition: tile.position || '50% 30%' }}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        {/* small Instagram badge, always visible (also on touch screens) */}
                        <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-maroon shadow">
                          <InstagramIcon className="h-3.5 w-3.5" />
                        </span>
                        {/* caption slides up on hover */}
                        <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-10 text-center text-[11px] uppercase tracking-[0.2em] text-white transition duration-300 group-hover:translate-y-0">
                          View on Instagram
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Reveal>
  );
}
