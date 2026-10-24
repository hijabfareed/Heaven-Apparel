// ---------------------------------------------------------------------------
// Reveal.jsx
// Wrap any section in <Reveal> to make it fade up when scrolled into view
// (uses the useReveal hook + the .reveal CSS class).
// ---------------------------------------------------------------------------
import useReveal from '../../hooks/useReveal.js';

export default function Reveal({ as: Tag = 'section', className = '', children }) {
  const ref = useReveal();
  return <Tag ref={ref} className={`reveal ${className}`}>{children}</Tag>;
}
