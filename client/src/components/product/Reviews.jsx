// ---------------------------------------------------------------------------
// Reviews.jsx
// The reviews block on a product page: the average rating with how many stars
// each score got, the reviews themselves, and a form for logged-in customers.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { fetchReviews, postReview } from '../../services/reviewService.js';
import { errorMessage } from '../../utils/format.js';
import Stars from '../ui/Stars.jsx';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';

const EMPTY_FORM = { rating: 0, title: '', comment: '' };

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Reviews({ productId }) {
  const { shopper } = useAuth();
  const { show } = useToast();
  const location = useLocation();

  // bumped after a new review, so the list reloads
  const [version, setVersion] = useState(0);
  const { data, loading, error } = useFetch(() => fetchReviews(productId), [productId, version]);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.rating) found.rating = 'Choose a rating';
    if (form.comment.trim().length < 10) found.comment = 'Write at least 10 characters';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      await postReview(productId, { rating: form.rating, title: form.title.trim(), comment: form.comment.trim() });
      setForm(EMPTY_FORM);
      setVersion((v) => v + 1);
      show('Thank you! Your review has been posted.');
    } catch (err) {
      show(errorMessage(err, 'Could not post your review'), 'error');
    } finally {
      setSending(false);
    }
  };

  const summary = data?.summary;
  const reviews = data?.reviews || [];

  return (
    <div>
      <h2 className="text-center text-2xl uppercase tracking-luxe">Customer reviews</h2>
      <span className="gold-rule" />

      {loading && !data && <p className="mt-8 text-center text-sm text-ink-soft">Loading reviews...</p>}
      {error && <p className="mt-8 text-center text-sm text-sale">Reviews could not be loaded.</p>}

      {summary && (
        <div className="mt-10 grid gap-10 md:grid-cols-[260px_1fr]">
          {/* ---- Average and the spread of stars ---- */}
          <div className="text-center md:text-left">
            <p className="font-logo text-5xl">{summary.count ? summary.average.toFixed(1) : '-'}</p>
            <div className="mt-2 flex justify-center md:justify-start">
              <Stars value={summary.average} size="h-5 w-5" />
            </div>
            <p className="mt-2 text-sm text-ink-soft">{summary.count} {summary.count === 1 ? 'review' : 'reviews'}</p>
            <ul className="mt-5 space-y-2 text-xs text-ink-soft">
              {[5, 4, 3, 2, 1].map((n) => {
                const share = summary.count ? (summary.distribution[n] / summary.count) * 100 : 0;
                return (
                  <li key={n} className="flex items-center gap-3">
                    <span className="w-3">{n}</span>
                    <span className="h-1.5 flex-1 bg-ivory-200">
                      <span className="block h-full bg-gold-400" style={{ width: `${share}%` }} />
                    </span>
                    <span className="w-6 text-right">{summary.distribution[n]}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ---- The reviews ---- */}
          <div>
            {reviews.length === 0 && <p className="text-sm text-ink-soft">No reviews yet. Be the first to review this piece.</p>}
            <ul className="divide-y divide-ivory-200">
              {reviews.map((r) => (
                <li key={r._id} className="py-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars value={r.rating} />
                    {r.title && <p className="font-medium">{r.title}</p>}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{r.comment}</p>
                  <p className="mt-3 text-xs text-ink-muted">
                    {r.author} &middot; {formatDate(r.createdAt)}
                    {r.verifiedPurchase && <span className="ml-2 text-maroon">Verified purchase</span>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ---- Write a review ---- */}
      <div className="mx-auto mt-12 max-w-xl border border-ivory-200 bg-white p-6 sm:p-8">
        <h3 className="text-center text-sm uppercase tracking-widest">Write a review</h3>
        {!shopper ? (
          <p className="mt-4 text-center text-sm text-ink-soft">
            <Link to="/login" state={{ from: location.pathname }} className="border-b border-gold text-ink">Log in</Link> to share your review.
          </p>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-widest text-ink-soft">Your rating</p>
              <Stars value={form.rating} onChange={(n) => setForm((f) => ({ ...f, rating: n }))} size="h-7 w-7" label="Your rating" />
              {errors.rating && <p className="mt-1 text-xs text-sale" role="alert">{errors.rating}</p>}
            </div>
            <Input label="Title (optional)" name="title" value={form.title} onChange={onChange} />
            <div>
              <label htmlFor="review-comment" className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">Your review</label>
              <textarea
                id="review-comment"
                name="comment"
                rows={4}
                value={form.comment}
                onChange={onChange}
                className={`w-full border bg-white px-4 py-3 text-sm focus:border-maroon focus:outline-none ${errors.comment ? 'border-sale' : 'border-ivory-200'}`}
              />
              {errors.comment && <p className="mt-1 text-xs text-sale" role="alert">{errors.comment}</p>}
            </div>
            <Button type="submit" fullWidth loading={sending}>Post review</Button>
          </form>
        )}
      </div>
    </div>
  );
}
