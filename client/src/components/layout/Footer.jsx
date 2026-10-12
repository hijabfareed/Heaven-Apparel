// ---------------------------------------------------------------------------
// Footer.jsx
// Contact details, social links, customer-care links and newsletter signup.
// Newsletter is front-end only for now (shows a thank-you, nothing is stored).
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { brand, contact, socialLinks, customerCare, navLinks } from '../../data/site.js';
import Container from '../ui/Container.jsx';

export default function Footer() {
  // useState: the email being typed and whether it was submitted
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const subscribe = (e) => {
    e.preventDefault(); // stop the browser reloading the page
    if (/^\S+@\S+\.\S+$/.test(email)) setDone(true);
  };

  return (
    <footer className="bg-maroon-700 text-ivory">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-3xl uppercase leading-none tracking-luxe">Heaven</p>
          <p className="font-script text-2xl leading-none text-gold-400">Apparel</p>
          <p className="mt-3 max-w-xs text-sm text-ivory/70">{brand.tagline}. Crafted in Pakistan, delivered to your door.</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs uppercase tracking-widest">
            {/* socialLinks.map: one external link per network */}
            {socialLinks.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="text-gold-400 hover:text-white">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm uppercase tracking-luxe text-gold-400">Shop</h3>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            {navLinks.map((l) => (
              <li key={l.to}><Link to={l.to} className="hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm uppercase tracking-luxe text-gold-400">Customer Care</h3>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            {customerCare.map((l) => (
              <li key={l.label}><Link to={l.to} className="hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
          <ul className="mt-6 space-y-1 text-sm text-ivory/80">
            <li>{contact.phone}</li>
            <li>{contact.email}</li>
            <li>{contact.address}</li>
            <li>{contact.hours}</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm uppercase tracking-luxe text-gold-400">Newsletter</h3>
          <p className="mt-4 text-sm text-ivory/80">New collections and private sales, straight to your inbox.</p>
          {done ? (
            <p className="mt-4 text-sm text-gold-400">Thank you. You are on the list.</p>
          ) : (
            <form onSubmit={subscribe} className="mt-4 flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                aria-label="Email for newsletter"
                className="min-w-0 flex-1 border border-ivory/30 bg-transparent px-4 py-3 text-sm text-ivory placeholder:text-ivory/50 focus:border-gold focus:outline-none"
              />
              <button className="bg-gold px-5 text-xs font-medium uppercase tracking-widest text-white hover:bg-gold-600">
                Join
              </button>
            </form>
          )}
        </div>
      </Container>

      <div className="border-t border-ivory/15 py-5 text-center text-xs text-ivory/60">
        &copy; {new Date().getFullYear()} {brand.name}. All rights reserved.
      </div>
    </footer>
  );
}
