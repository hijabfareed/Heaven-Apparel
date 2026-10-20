// ---------------------------------------------------------------------------
// Icons.jsx
// Small inline SVG icons (no icon library needed). Each takes an optional
// className so size/colour are controlled with Tailwind (`h-5 w-5`).
// ---------------------------------------------------------------------------

// Shared wrapper: all icons are 24x24 line icons that inherit text colour
const Svg = ({ className = 'h-5 w-5', children, fill = 'none' }) => (
  <svg
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const MenuIcon = (p) => <Svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>;
export const CloseIcon = (p) => <Svg {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>;
export const SearchIcon = (p) => <Svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></Svg>;
export const UserIcon = (p) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></Svg>;
// Shopping cart (trolley) outline used in the header
export const CartIcon = (p) => (
  <Svg {...p}>
    <path d="M2.5 4h2.6l2.1 10.2a1 1 0 001 .8h9.1a1 1 0 001-.76L20 7.5H6.2" />
    <circle cx="9.5" cy="19" r="1.3" />
    <circle cx="17" cy="19" r="1.3" />
  </Svg>
);
export const BagIcon = (p) => <Svg {...p}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" /></Svg>;
export const ChevronLeft = (p) => <Svg {...p}><path d="M15 5l-7 7 7 7" /></Svg>;
export const ChevronRight = (p) => <Svg {...p}><path d="M9 5l7 7-7 7" /></Svg>;
export const ChevronDown = (p) => <Svg {...p}><path d="M5 9l7 7 7-7" /></Svg>;
export const FilterIcon = (p) => <Svg {...p}><path d="M4 6h16M7 12h10M10 18h4" /></Svg>;
export const TrashIcon = (p) => <Svg {...p}><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" /></Svg>;
export const CheckIcon = (p) => <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
// Instagram glyph (rounded square, lens, dot)
export const InstagramIcon = (p) => (
  <Svg {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
  </Svg>
);
// Social glyphs used in the footer (simple line versions)
export const FacebookIcon = (p) => (
  <Svg {...p}>
    <path d="M14.5 21v-8h2.7l.5-3.2h-3.2V7.9c0-.9.4-1.6 1.7-1.6h1.6V3.4c-.4 0-1.4-.2-2.5-.2-2.5 0-4 1.5-4 4.2v2.4H8.5V13h2.8v8" />
  </Svg>
);
export const TikTokIcon = (p) => (
  <Svg {...p}>
    <path d="M14 3.5v11.2a3.6 3.6 0 11-3.6-3.6" />
    <path d="M14 3.5c.3 2.3 1.8 3.9 4.2 4.1" />
  </Svg>
);
export const YouTubeIcon = (p) => (
  <Svg {...p}>
    <rect x="2.8" y="5.8" width="18.4" height="12.4" rx="3.4" />
    <path d="M10.3 9.4v5.2l4.5-2.6z" />
  </Svg>
);
export const ArrowDownIcon = (p) => <Svg {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Svg>;
export const ArrowUpIcon = (p) => <Svg {...p}><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;
export const PhoneIcon = (p) => <Svg {...p}><path d="M6.5 4h3l1.5 4-2 1.3a11 11 0 005.7 5.7L16 13l4 1.5v3a2 2 0 01-2.2 2A15.5 15.5 0 014.5 6.2 2 2 0 016.5 4z" /></Svg>;
export const MailIcon = (p) => <Svg {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></Svg>;
export const PinIcon = (p) => <Svg {...p}><path d="M12 21s-6-5.6-6-10a6 6 0 0112 0c0 4.4-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></Svg>;
export const ClockIcon = (p) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>;
export const WhatsAppIcon = (p) => (
  <Svg {...p}>
    <path d="M4 20l1.3-4.2A8 8 0 118.3 18.8L4 20z" />
    <path d="M9 9.5c.3 2 2.5 4.2 4.7 4.7l1.2-1.1-1.8-1-.8.6c-.9-.4-1.5-1-1.9-1.9l.6-.8-1-1.8L9 9.5z" />
  </Svg>
);

// Heart: `filled` shows the wishlisted state
export const HeartIcon = ({ filled = false, ...p }) => (
  <Svg {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
  </Svg>
);
