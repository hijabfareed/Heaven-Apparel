// ---------------------------------------------------------------------------
// Footer.jsx
// Warm charcoal footer (gold accents) in three columns: brand, description and social
// icons; Customer Care links; and Contact details (with a WhatsApp chat link). A gold
// line and a bottom bar (centred copyright and developer credit)
// finish it. The newsletter signup lives in the card above the footer, so it
// is not repeated here.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { customerCare } from '../../data/site.js';
import { useContent } from '../../context/ContentContext.jsx';
import Container from '../ui/Container.jsx';
import {
  InstagramIcon,
  PhoneIcon, MailIcon, PinIcon, ClockIcon, WhatsAppIcon,
} from '../ui/Icons.jsx';

// social network name -> its icon
const SOCIAL_ICONS = {
  Instagram: InstagramIcon,
  WhatsApp: WhatsAppIcon,
  Email: MailIcon,
};

// Small gold column heading with a short rule under it
// The title is centred in a band as tall as the logo, so every column's text starts on the same line
const ColumnTitle = ({ children }) => (
  <div className="flex h-32 flex-col justify-center">
    <h3 className="font-logo text-sm uppercase tracking-[0.25em] text-gold-400">{children}</h3>
    <span className="mt-3 block h-px w-10 bg-gold/60" />
  </div>
);

const linkClass = 'transition-colors hover:text-gold-400';

export default function Footer() {
  // brand words, contact details and the Instagram link are editable in Admin > Site content
  const site = useContent('site');
  const socialLinks = [
    ...(site.instagramUrl ? [{ label: 'Instagram', href: site.instagramUrl }] : []),
    ...(site.whatsapp ? [{ label: 'WhatsApp', href: `https://wa.me/${site.whatsapp}` }] : []),
    ...(site.email ? [{ label: 'Email', href: `mailto:${site.email}` }] : []),
  ];
  return (
    <footer className="bg-[#1d1a18] text-ivory">
      {/* gold line along the top edge */}
      <div className="h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr] lg:gap-10">
        {/* ---------- Brand + description + social ---------- */}
        <div>
          {/* same band height as the column titles (see ColumnTitle) */}
          <div className="flex h-32 flex-col justify-center">
            <img
              src="/assets/brand/heaven-apparel-mark.png"
              alt=""
              width="160"
              height="192"
              className="h-24 w-auto self-start"
            />
            <p className="mt-3 font-logo text-base uppercase tracking-[0.2em] text-gold-400">{site.brandName}</p>
          </div>
          {/* one paragraph, justified to the column width so both edges line up */}
          {site.footerDetail && (
            <p className="mt-5 text-sm leading-relaxed text-ivory/75 [text-align:justify]">{site.footerDetail}</p>
          )}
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

        {/* ---------- Customer care ---------- */}
        <div className="lg:pl-12">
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
              <a href={`tel:${site.phone.replace(/\s/g, '')}`} className={linkClass}>{site.phone}</a>
            </li>
            <li className="flex gap-3">
              <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <a href={`mailto:${site.email}`} className={`break-all ${linkClass}`}>{site.email}</a>
            </li>
            <li className="flex gap-3">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{site.address}</span>
            </li>
            <li className="flex gap-3">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{site.hours}</span>
            </li>
          </ul>
          <a
            href={`https://wa.me/${site.whatsapp}`}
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
          <p>&copy; {new Date().getFullYear()} {site.brandName}. All Rights Reserved.</p>
          <p>
            Designed &amp; Developed by <strong className="font-semibold text-[#EBD39F]">Hijab Fareed</strong> | Ezitech
            Software House Internship Program
          </p>
        </Container>
      </div>
    </footer>
  );
}
