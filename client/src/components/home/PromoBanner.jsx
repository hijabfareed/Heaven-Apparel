// ---------------------------------------------------------------------------
// PromoBanner.jsx  ("The Bridal Edit")
// Editorial two-column feature for the bridal campaign. The text sits on the
// cream background (always readable, never on top of a busy photo) and the
// photo is framed in a tall arch with a gold outline behind it. Under the text
// there is a "Shop Formals" button and a WhatsApp consultation link. The photo
// is used only here; product photos are NOT repeated in this section, because
// the same pieces already appear in the product sections of the home page.
// On phones the photo comes first and the text below it.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { WHATSAPP_NUMBER } from '../../data/constants.js';
import Container from '../ui/Container.jsx';
import { WhatsAppIcon } from '../ui/Icons.jsx';
import Reveal from '../product/Reveal.jsx';

const points = [
  'Made to order in 2 to 3 weeks',
  'Hand-embellished with zardozi and tilla',
  'Personal styling help on WhatsApp',
];

const consultLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hello Heaven Apparel, I would like a bridal consultation.'
)}`;

export default function PromoBanner() {
  return (
    <Reveal className="bg-ivory-100 py-16 sm:py-24">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          {/* ---------- Photo in an arch (first on phones) ---------- */}
          <div className="relative mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
            {/* gold outline offset behind the arch */}
            <span className="arch pointer-events-none absolute -right-3 top-4 h-full w-full border border-gold/70" />
            <div className="arch relative aspect-[4/5] overflow-hidden shadow-soft ring-1 ring-gold/60 lg:aspect-[10/11]">
              <img
                src="/assets/banners/bridal-promo.jpg"
                alt="Bridal couture in hand-embellished silk and net"
                loading="lazy"
                className="h-full w-full object-cover"
                style={{ objectPosition: '50% 40%' }}
              />
            </div>
          </div>

          {/* ---------- Text ---------- */}
          <div className="text-center lg:order-1 lg:text-left">
            <p className="font-script text-5xl leading-none text-gold sm:text-7xl">Wedding season</p>
            <div className="mt-4 flex items-center justify-center gap-3 lg:justify-start">
              <span className="h-px w-10 bg-gold" />
              <span className="font-logo text-xs uppercase tracking-[0.3em] text-ink-soft sm:text-sm">Bridal &amp; Formals</span>
            </div>
            <h2 className="mt-3 font-hero text-4xl uppercase leading-[1.05] tracking-[0.04em] text-maroon sm:text-6xl">
              The Bridal Edit
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-ink-soft lg:mx-0">
              Hand-embellished formals, made to order and styled with you by our team, from the first fitting to the
              final dupatta.
            </p>

            <ul className="mx-auto mt-6 max-w-lg space-y-2.5 text-left text-sm text-ink lg:mx-0">
              {/* points.map: one line per promise, each with a small gold diamond */}
              {points.map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                to="/category/formals"
                className="inline-block bg-maroon px-9 py-4 text-xs font-medium uppercase tracking-[0.25em] text-ivory transition-colors hover:bg-maroon-700"
              >
                Shop Formals
              </Link>
              <a
                href={consultLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-maroon px-7 py-4 text-xs font-medium uppercase tracking-[0.2em] text-maroon transition-colors hover:bg-maroon hover:text-ivory"
              >
                <WhatsAppIcon className="h-4 w-4" /> Book a consultation
              </a>
            </div>
          </div>
        </div>
      </Container>
    </Reveal>
  );
}
