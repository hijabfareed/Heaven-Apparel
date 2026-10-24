// ---------------------------------------------------------------------------
// SearchPanel.jsx
// Dropdown search under the header. While typing it shows instant suggestions
// (debounced so we call the API ~300 ms after the last keystroke, not on every
// key). Enter or "View all results" opens the full /search page.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchSuggestions } from '../../services/productService.js';
import useDebounce from '../../hooks/useDebounce.js';
import { formatPrice } from '../../utils/format.js';
import { SearchIcon, CloseIcon } from '../ui/Icons.jsx';
import { Spinner } from '../ui/Skeleton.jsx';

export default function SearchPanel({ open, onClose }) {
  const navigate = useNavigate();
  // useRef: the input element, so we can focus it when the panel opens
  const inputRef = useRef(null);
  // useState: what the user typed, the suggestions and a loading flag
  const [text, setText] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  // useDebounce: `term` only updates 300 ms after typing stops
  const term = useDebounce(text.trim(), 300);

  // useEffect: focus the input and listen for Escape while open
  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // useEffect: fetch suggestions whenever the debounced term changes
  useEffect(() => {
    if (term.length < 2) {
      setResults([]);
      return undefined;
    }
    let ignore = false; // protects against out-of-order responses
    setLoading(true);
    fetchSuggestions(term)
      .then((list) => !ignore && setResults(list))
      .catch(() => !ignore && setResults([]))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [term]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    navigate(`/search?q=${encodeURIComponent(text.trim())}`);
    onClose();
  };

  return (
    <div className="border-b border-ivory-200 bg-ivory shadow-soft">
      <div className="mx-auto max-w-3xl px-4 py-5">
        <form onSubmit={submit} className="flex items-center gap-3 border-b-2 border-ink pb-2" role="search">
          <SearchIcon className="h-5 w-5 shrink-0" />
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search dresses, fabrics, collections"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent text-base placeholder:text-ink-muted focus:outline-none"
          />
          {loading && <Spinner />}
          <button type="button" onClick={onClose} aria-label="Close search"><CloseIcon /></button>
        </form>

        {term.length >= 2 && !loading && results.length === 0 && (
          <p className="py-6 text-center text-sm text-ink-soft">No pieces found for "{term}".</p>
        )}

        {results.length > 0 && (
          <div>
            <ul className="divide-y divide-ivory-200">
              {/* results.map: one suggestion row per product */}
              {results.map((p) => (
                <li key={p._id}>
                  <Link to={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-4 py-3 hover:bg-ivory-100">
                    <img src={p.image} alt="" className="h-16 w-12 shrink-0 object-cover object-top" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-widest text-gold-600">{p.fabric}</p>
                      <p className="truncate font-serif text-lg">{p.name}</p>
                      <p className="text-xs text-ink-muted">{p.category}</p>
                    </div>
                    <p className="text-sm">{formatPrice(p.price)}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to={`/search?q=${encodeURIComponent(term)}`}
              onClick={onClose}
              className="mt-3 block py-2 text-center text-xs font-medium uppercase tracking-widest underline"
            >
              View all results
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
