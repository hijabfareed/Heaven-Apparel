// ---------------------------------------------------------------------------
// Footer.jsx
// Warm charcoal footer (gold accents) in four columns: brand + social icons, Shop links,
// Customer Care links and Contact details (with a WhatsApp chat link). A gold
// line and a bottom bar (centred copyright and developer credit)
// finish it. The newsletter signup lives in the card above the footer, so it
// is not repeated here.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { brand, contact, socialLinks, customerCare } from '../../data/site.js';
import { useCategories } from '../../context/CategoriesContext.jsx';
import { WHATSAPP_NUMBER } from '../../data/constants.js';
import Container from '../ui/Container.jsx';
import {
  InstagramIcon,
  PhoneIcon, MailIcon, PinIcon, ClockIcon, WhatsAppIcon,
} from '../ui/Icons.jsx';

// social network name -> its icon
const SOCIAL_ICONS = {
  Instagram: InstagramIcon,
};

// Small gold column heading with a short rule under it
const ColumnTitle = ({ children }) => (
  <div>
    <h3 className="font-logo text-sm uppercase tracking-[0.25em] text-gold-400">{children}</h3>
    <span className="mt-3 block h-px w-10 bg-gold/60" />
  </div>
);

const linkClass = 'transition-colors hover:text-gold-400';

export default function Footer() {
  // the Shop column lists the categories the admin has created
  const { links: navLinks } = useCategories();
  return (
    <footer className="bg-[#1d1a18] text-ivory">
      {/* gold line along the top edge */}
      <div className="h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1.3fr] lg:gap-10">
        {/* ---------- Brand + social ---------- */}
        <div>
          <p className="font-logo text-2xl uppercase leading-none tracking-[0.2em]">{brand.name}</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/75">
            {brand.tagline}. Hand-finished in Pakistan and delivered to your door.
          </p>
          <ul className="mt-6 flex gap-3">
            {/* socialLinks.map: one round icon button per network */}
            {socialLinks.map((s) => {
              const Icon = SOCIAL_ICONS[s.label];
              return (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 text-gold-400 transition-colors hover:bg-gold hover:text-[#1d1a18]"
                  >
                    {Icon ? <Icon className="h-[18px] w-[18px]" /> : s.label[0]}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ---------- Shop ---------- */}
        <div>
          <ColumnTitle>Shop</ColumnTitle>
          <ul className="mt-5 space-y-3 text-sm text-ivory/80">
            {navLinks.filter((l) => !l.extra).map((l) => (
              <li key={l.to} className={l.child ? 'pl-4' : ''}>
                <Link to={l.to} className={linkClass}>{l.child ? `- ${l.label}` : l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- Customer care ---------- */}
        <div>
          <ColumnTitle>Customer Care</ColumnTitle>
          <ul className="mt-5 space-y-3 text-sm text-ivory/80">
            {customerCare.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className={linkClass}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- Contact ---------- */}
        <div>
          <ColumnTitle>Contact Us</ColumnTitle>
          <ul className="mt-5 space-y-4 text-sm text-ivory/80">
            <li className="flex gap-3">
              <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className={linkClass}>{contact.phone}</a>
            </li>
            <li className="flex gap-3">
              <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <a href={`mailto:${contact.email}`} className={`break-all ${linkClass}`}>{contact.email}</a>
            </li>
            <li className="flex gap-3">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{contact.address}</span>
            </li>
            <li className="flex gap-3">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{contact.hours}</span>
            </li>
          </ul>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 border border-gold/60 px-5 py-3 text-[11px] uppercase tracking-[0.22em] text-gold-400 transition-colors hover:bg-gold hover:text-[#1d1a18]"
          >
            <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
          </a>
        </div>
      </Container>

      {/* ---------- Bottom bar: centred copyright + credit ---------- */}
      <div className="border-t border-ivory/10">
        <Container className="space-y-2 pb-20 pt-7 text-center text-sm text-gold-400 sm:pb-7">
          <p>&copy; {new Date().getFullYear()} {brand.name}. All Rights Reserved.</p>
          <p>
            Designed &amp; Developed by <strong className="font-semibold text-[#EBD39F]">Hijab Fareed</strong> | Ezitech
            Software House Internship Program
          </p>
        </Container>
      </div>
    </footer>
  );
}
