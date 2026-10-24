// ---------------------------------------------------------------------------
// Card.jsx
// A white surface with a thin border: used for dashboard stats, order
// summaries and form panels.
// ---------------------------------------------------------------------------
export default function Card({ className = '', children, ...props }) {
  return (
    <div className={`border border-ivory-200 bg-white p-5 sm:p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}
