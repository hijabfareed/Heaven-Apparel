// ---------------------------------------------------------------------------
// Pagination.jsx
// Previous / numbered pages / Next. Long ranges collapse to "1 ... 4 5 6 ... 9".
// `onPage(n)` is called with the page the user picked.
// ---------------------------------------------------------------------------
import { ChevronLeft, ChevronRight } from '../ui/Icons.jsx';

// Build the list of page numbers (and "gap" markers) to display
const buildPages = (page, pages) => {
  const wanted = new Set([1, pages, page - 1, page, page + 1]);
  // filter: drop numbers outside 1..pages; sort: ascending order
  const list = [...wanted].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out = [];
  list.forEach((n, i) => {
    if (i > 0 && n - list[i - 1] > 1) out.push('gap');
    out.push(n);
  });
  return out;
};

export default function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  const btn = 'flex h-10 min-w-10 items-center justify-center border px-3 text-sm transition-colors';

  return (
    <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Previous page"
        className={`${btn} border-ivory-200 bg-white disabled:opacity-40`}>
        <ChevronLeft className="h-4 w-4" />
      </button>
      {buildPages(page, pages).map((n, i) =>
        n === 'gap' ? (
          <span key={`gap-${i}`} className="px-1 text-ink-muted">...</span>
        ) : (
          <button key={n} onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined}
            className={`${btn} ${n === page ? 'border-maroon bg-maroon text-ivory' : 'border-ivory-200 bg-white hover:border-maroon'}`}>
            {n}
          </button>
        )
      )}
      <button disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Next page"
        className={`${btn} border-ivory-200 bg-white disabled:opacity-40`}>
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
