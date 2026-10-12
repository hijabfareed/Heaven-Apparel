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
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-700/85 via-maroon-700/40 to-transparent" />
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-[1400px] px-6 text-white lg:px-10">
            <p className="font-script text-3xl leading-none text-gold-400 sm:text-5xl">Wedding season</p>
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
