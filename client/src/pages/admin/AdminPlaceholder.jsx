// ---------------------------------------------------------------------------
// AdminPlaceholder.jsx
// Stand-in for the admin sections that are built on Days 18 to 20
// (Products, Orders, Categories). The route and sidebar link already exist.
// ---------------------------------------------------------------------------
import Card from '../../components/ui/Card.jsx';

export default function AdminPlaceholder({ title, day }) {
  return (
    <div>
      <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">{title}</h1>
      <Card className="mt-8 text-center">
        <p className="font-serif text-xl">Coming soon</p>
        <p className="mt-2 text-sm text-ink-soft">
          {title} management is planned for {day}. The API and sidebar link are ready for it.
        </p>
      </Card>
    </div>
  );
}
