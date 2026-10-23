// components/layout/AnnouncementBar.jsx
// PURPOSE: the thin dark strip at the very top with the current campaign.
// DATA FLOW: text and link come from data/site.js, so marketing can change
// them without touching JSX.
import { Link } from 'react-router-dom'
import { site } from '../../data/site'

export default function AnnouncementBar() {
  return (
    <div className="flex h-9 items-center justify-center bg-charcoal px-4 text-center text-[11px] uppercase tracking-[0.22em] text-ivory">
      <Link to={site.announcementLink} className="link-underline hover:text-champagne-light">
        {site.announcement}
      </Link>
    </div>
  )
}
