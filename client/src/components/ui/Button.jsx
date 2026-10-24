// ---------------------------------------------------------------------------
// Button.jsx
// Reusable button. Pick a look with `variant`, a size with `size`.
// If a `to` prop is passed it renders a router <Link> (so it behaves as a
// link but looks like a button); `href` renders a normal <a>.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';

// Lookup tables keep the class names in one place (easy to restyle).
const variants = {
  primary: 'bg-maroon text-ivory hover:bg-maroon-700 border border-maroon',
  gold: 'bg-gold text-white hover:bg-gold-600 border border-gold',
  outline: 'bg-transparent text-maroon border border-maroon hover:bg-maroon hover:text-ivory',
  light: 'bg-ivory text-ink border border-ivory hover:bg-white',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-ivory-100',
  whatsapp: 'bg-[#1F8A4C] text-white border border-[#1F8A4C] hover:bg-[#17703c]',
};
const sizes = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-3 text-xs', lg: 'px-8 py-4 text-sm' };

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  to,
  href,
  className = '',
  children,
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 font-medium uppercase tracking-widest',
    'transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    fullWidth ? 'w-full' : '',
    className,
  ].join(' ');

  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
  if (href) return <a href={href} className={classes} {...props}>{children}</a>;
  return (
    <button className={classes} disabled={loading || props.disabled} {...props}>
      {loading ? 'Please wait...' : children}
    </button>
  );
}
