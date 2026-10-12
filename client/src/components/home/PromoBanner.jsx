// ---------------------------------------------------------------------------
// PromoBanner.jsx
// Full-width promotional banner with a "Shop Now" button (formals campaign).
// ---------------------------------------------------------------------------
import Button from '../ui/Button.jsx';
import Reveal from '../product/Reveal.jsx';

export default function PromoBanner() {
  return (
    <Reveal as="section" className="relative">
      <div className="relative h-[420px] w-full overflow-hidden sm:h-[520px]">
        <img
          src="/assets/hero/bridal-couture.jpg"
          alt="Bridal couture"
          loading="lazy"
          className="h-full w-full object-cover"
          style={{ objectPosition: '50% 30%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-[1400px] px-6 text-white lg:px-10">
            <p className="text-xs uppercase tracking-[0.35em] text-gold-400">Wedding season</p>
            <h2 className="mt-3 max-w-md font-serif text-3xl uppercase leading-tight tracking-luxe sm:text-5xl">
              The Bridal Edit
            </h2>
            <p className="mt-3 max-w-sm text-sm text-white/85">
              Hand-embellished formals, made to order and styled with you by our team.
            </p>
            <div className="mt-6"><Button to="/category/formals" variant="gold" size="lg">Shop Now</Button></div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
