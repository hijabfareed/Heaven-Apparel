// ---------------------------------------------------------------------------
// FeaturesStrip.jsx
// Slim trust band under the hero: delivery, cash on delivery, exchange and
// WhatsApp support. Sits on the lattice-patterned maroon background.
// ---------------------------------------------------------------------------
import Container from '../ui/Container.jsx';

const features = [
  { title: 'Free Delivery', text: 'On orders above Rs. 15,000' },
  { title: 'Cash on Delivery', text: 'Pay when it arrives, nationwide' },
  { title: '7-Day Exchange', text: 'Easy exchange on unused pieces' },
  { title: 'WhatsApp Styling', text: 'Personal help for couture orders' },
];

export default function FeaturesStrip() {
  return (
    <section className="bg-jaali py-8 text-ivory">
      <Container className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
        {/* features.map: one column per promise */}
        {features.map((f) => (
          <div key={f.title}>
            <p className="font-serif text-base uppercase tracking-luxe text-gold-400 sm:text-lg">{f.title}</p>
            <p className="mt-1 text-xs text-ivory/80 sm:text-sm">{f.text}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
