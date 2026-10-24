// ---------------------------------------------------------------------------
// NotFound.jsx
// Shown for any URL that matches no route.
// ---------------------------------------------------------------------------
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-serif text-7xl text-gold">404</p>
      <h1 className="mt-4 text-2xl uppercase tracking-luxe">Page not found</h1>
      <p className="mt-3 text-sm text-ink-soft">The page you are looking for has moved or does not exist.</p>
      <div className="mt-8"><Button to="/">Back to home</Button></div>
    </Container>
  );
}
