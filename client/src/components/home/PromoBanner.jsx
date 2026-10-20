// ---------------------------------------------------------------------------
// PromoBanner.jsx
// Full-width promotional banner for the bridal campaign. It keeps the photo's
// own 16:9 shape on large screens (so the whole scene and the model are
// visible, not a thin strip), uses a light neutral shade only behind the text
// and a white outline "Shop Now" button.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import Reveal from '../product/Reveal.jsx';

export default function PromoBanner() {
  return (
    <Reveal as="section">
      <div className="relative h-[560px] w-full overflow-hidden md:aspect-[16/9] md:h-auto md:max-h-[880px]">
        <img
          src="/assets/hero/bridal-couture.jpg"
          alt="Bridal couture"
          loading="lazy"
          className="h-full w-full object-cover"
          style={{ objectPosition: '82% 30%' }}
        />

        {/* Soft neutral shade, only where the text sits (no coloured vignette) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent md:bg-gradient-to-r md:from-black/50 md:via-black/10 md:to-transparent" />

        <div className="absolute inset-0 flex items-end pb-14 md:items-center md:pb-0">
          <div className="mx-auto w-full max-w-[1500px] px-6 text-white lg:px-14">
            <div className="max-w-xl">
              <p className="font-script text-5xl leading-none text-white drop-shadow sm:text-7xl">Wedding season</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="h-px w-10 bg-white/70" />
                <span className="font-logo text-xs uppercase tracking-[0.3em] sm:text-sm">Bridal &amp; Formals</span>
              </div>
              <h2 className="mt-3 whitespace-nowrap font-hero text-[28px] uppercase leading-none tracking-[0.03em] min-[400px]:text-4xl sm:text-6xl sm:tracking-[0.04em] lg:text-7xl">
                The Bridal Edit
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
                Hand-embellished formals, made to order and styled with you by our team.
              </p>
              <Link
                to="/category/formals"
                className="mt-7 inline-block border border-white px-9 py-4 text-xs font-medium uppercase tracking-[0.25em] text-white transition-colors hover:bg-white hover:text-ink"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
