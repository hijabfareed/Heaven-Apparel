// ---------------------------------------------------------------------------
// AnnouncementBar.jsx
// Thin dark promo strip at the very top. Text and link come from data/site.js.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { announcement } from '../../data/site.js';

export default function AnnouncementBar() {
  return (
    <div className="bg-[#1b1b1b] px-4 py-2 text-center text-[11px] tracking-wide text-white sm:text-xs">
      <span>{announcement.text} - </span>
      <Link to={announcement.linkTo} className="font-medium underline-offset-2 hover:text-gold-400 hover:underline">
        {announcement.linkLabel}
      </Link>
    </div>
  );
}
