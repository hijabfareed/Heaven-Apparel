// ---------------------------------------------------------------------------
// FeaturesStrip.jsx
// Trust strip under the hero: delivery, cash on delivery, exchange and
// WhatsApp support. A light cream band with thin gold lines, a gold-ringed icon
// per promise (icon beside the text) and thin dividers between them on large
// screens. Two columns on phones, four on desktop. The words and icons are
// editable in Admin > Site content.
// ---------------------------------------------------------------------------
import { useContent } from '../../context/ContentContext.jsx';
import Container from '../ui/Container.jsx';
import { TruckIcon, CashIcon, ExchangeIcon, WhatsAppIcon } from '../ui/Icons.jsx';

// the icon names an admin can choose from
const ICONS = { truck: TruckIcon, cash: CashIcon, exchange: ExchangeIcon, whatsapp: WhatsAppIcon };

export default function FeaturesStrip() {
  const { items } = useContent('features');
  if (!items.length) return null;

  return (
    <section className="border-y border-gold/40 bg-[#FFFCF7]">
      <Container className="grid grid-cols-2 lg:grid-cols-4">
        {/* items.map: one item per promise */}
        {items.map(({ icon, title, text }, i) => {
          const Icon = ICONS[icon] || TruckIcon;
          return (
            <div
              key={`${title}-${i}`}
              className={`flex items-center gap-3 px-3 py-5 sm:justify-center sm:gap-4 sm:px-5 sm:py-7 lg:px-6 ${
                i > 0 ? 'lg:border-l lg:border-gold/30' : ''
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/60 text-gold sm:h-12 sm:w-12">
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              <div>
                <p className="font-logo text-[11px] uppercase leading-snug tracking-[0.14em] text-maroon sm:text-sm sm:tracking-[0.18em]">{title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-soft sm:mt-1 sm:text-[13px]">{text}</p>
              </div>
            </div>
          );
        })}
      </Container>
    </section>
  );
}
