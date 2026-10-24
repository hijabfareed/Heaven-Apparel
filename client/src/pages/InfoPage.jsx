// ---------------------------------------------------------------------------
// InfoPage.jsx  (route: /info/:slug)
// Simple content pages linked from the footer (shipping, returns, size guide,
// contact). Titles, paragraphs, the size table and the contact details all come
// from the editable site content (Admin > Site content), so an admin can change
// them without touching code. Defaults live in data/contentDefaults.js.
// ---------------------------------------------------------------------------
import { useParams, Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import Container from '../components/ui/Container.jsx';

export default function InfoPage() {
  const { slug } = useParams();
  const shipping = useContent('shipping');
  const returns = useContent('returns');
  const sizeGuide = useContent('sizeGuide');
  const contactPage = useContent('contactPage');
  const site = useContent('site');

  // slug in the URL -> the title and the body of that page
  const bullets = (lines) => (
    <ul className="list-disc space-y-3 pl-5">
      {/* lines.map: one bullet per paragraph */}
      {lines.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}
    </ul>
  );
  const pages = {
    shipping: { title: shipping.title, body: () => bullets(shipping.lines) },
    returns: { title: returns.title, body: () => bullets(returns.lines) },
    'size-guide': {
      title: sizeGuide.title,
      body: () => (
        <table className="w-full max-w-md text-left text-sm">
          <thead><tr className="border-b border-ivory-200"><th className="py-2">Size</th><th>Bust (in)</th><th>Waist (in)</th><th>Hip (in)</th></tr></thead>
          <tbody>
            {/* rows.map: one table row per size */}
            {sizeGuide.rows.map((r, i) => (
              <tr key={`${r.size}-${i}`} className="border-b border-ivory-200">
                <td className="py-2">{r.size}</td><td>{r.bust}</td><td>{r.waist}</td><td>{r.hip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    contact: {
      title: contactPage.title,
      body: () => (
        <div className="space-y-4">
          {contactPage.intro && <p>{contactPage.intro}</p>}
          <ul className="space-y-2">
            <li>Phone / WhatsApp: {site.phone}</li>
            <li>Email: {site.email}</li>
            <li>Studio: {site.address}</li>
            <li>Hours: {site.hours}</li>
          </ul>
        </div>
      ),
    },
  };
  const page = pages[slug];

  if (!page) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-2xl uppercase tracking-luxe">Page not found</h1>
        <Link to="/" className="mt-4 inline-block border-b border-gold">Back to home</Link>
      </Container>
    );
  }
  return (
    <Container className="max-w-3xl py-14">
      <h1 className="text-3xl uppercase tracking-luxe">{page.title}</h1>
      <span className="gold-rule !mx-0" />
      <div className="mt-8 text-sm leading-relaxed text-ink-soft">{page.body()}</div>
    </Container>
  );
}
