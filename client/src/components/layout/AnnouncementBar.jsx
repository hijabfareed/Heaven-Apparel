// ---------------------------------------------------------------------------
// AnnouncementBar.jsx
// Thin promo strip above the header. Text and link come from data/site.js.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { announcement } from '../../data/site.js';

export default function AnnouncementBar() {
  return (
    <div className="bg-emerald px-4 py-2 text-center text-[11px] uppercase tracking-widest text-ivory">
      <span>{announcement.text}</span>
      <Link to={announcement.linkTo} className="ml-2 border-b border-gold-400 text-gold-400 hover:text-white">
        {announcement.linkLabel}
      </Link>
    </div>
  );
}
