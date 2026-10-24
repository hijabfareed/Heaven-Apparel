// ---------------------------------------------------------------------------
// Container.jsx
// Centres page content and applies the same side padding everywhere, so all
// sections line up. `as` lets you render a <section> or <main> instead of <div>.
// ---------------------------------------------------------------------------
export default function Container({ as: Tag = 'div', className = '', children }) {
  return <Tag className={`mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10 ${className}`}>{children}</Tag>;
}
