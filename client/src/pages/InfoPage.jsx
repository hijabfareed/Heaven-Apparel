// ---------------------------------------------------------------------------
// InfoPage.jsx  (route: /info/:slug)
// Simple content pages linked from the footer (shipping, returns, size guide,
// contact). Copy comes from data/productInfo.js and data/site.js.
// ---------------------------------------------------------------------------
import { useParams, Link } from 'react-router-dom';
import Container from '../components/ui/Container.jsx';
import { shippingInfo, returnsInfo } from '../data/productInfo.js';
import { contact } from '../data/site.js';

const SIZE_ROWS = [
  ['XS', '32', '26', '35'],
  ['S', '34', '28', '37'],
  ['M', '36', '30', '39'],
  ['L', '38', '32', '41'],
  ['XL', '40', '34', '43'],
];

const pages = {
  shipping: { title: 'Shipping and Delivery', body: () => <ul className="list-disc space-y-3 pl-5">{shippingInfo.map((t) => <li key={t}>{t}</li>)}</ul> },
  returns: { title: 'Returns and Exchange', body: () => <ul className="list-disc space-y-3 pl-5">{returnsInfo.map((t) => <li key={t}>{t}</li>)}</ul> },
  'size-guide': {
    title: 'Size Guide',
    body: () => (
      <table className="w-full max-w-md text-left text-sm">
        <thead><tr className="border-b border-ivory-200"><th className="py-2">Size</th><th>Bust (in)</th><th>Waist (in)</th><th>Hip (in)</th></tr></thead>
        <tbody>
          {/* map: one table row per size */}
          {SIZE_ROWS.map((r) => (
            <tr key={r[0]} className="border-b border-ivory-200">{r.map((c, i) => <td key={i} className="py-2">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    ),
  },
  contact: {
    title: 'Contact Us',
    body: () => (
      <ul className="space-y-2">
        <li>Phone / WhatsApp: {contact.phone}</li>
        <li>Email: {contact.email}</li>
        <li>Studio: {contact.address}</li>
        <li>Hours: {contact.hours}</li>
      </ul>
    ),
  },
};

export default function InfoPage() {
  const { slug } = useParams();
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
