// ---------------------------------------------------------------------------
// Badge.jsx
// Small label: "New", "Sale", order status, category tag.
// ---------------------------------------------------------------------------
const tones = {
  neutral: 'bg-ivory-100 text-ink-soft',
  emerald: 'bg-emerald text-ivory',
  gold: 'bg-gold-50 text-gold-600',
  sale: 'bg-sale text-white',
  success: 'bg-emerald-50 text-emerald',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
};

export default function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
