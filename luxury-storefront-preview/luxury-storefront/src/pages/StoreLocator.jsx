// pages/StoreLocator.jsx
// PURPOSE: lists our stores with a city filter and shows the selected store
// on an embedded Google Map (no API key needed for the basic embed).
// DATA FLOW: stores from data/site.js -> filter() by the chosen city ->
// clicking a store saves it in state -> the map iframe's URL updates.
import { useMemo, useState } from 'react'
import { Clock, MapPin, Navigation, Phone } from 'lucide-react'
import { stores } from '../data/site'
import PageHeader from '../components/ui/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function StoreLocator() {
  useDocumentTitle('Store Locator')
  const [city, setCity] = useState('All')
  const [selected, setSelected] = useState(stores[0])

  // Unique city names for the filter buttons, with "All" first.
  const cities = useMemo(() => ['All', ...new Set(stores.map((s) => s.city))], [])
  const visibleStores = city === 'All' ? stores : stores.filter((s) => s.city === city)

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(selected.mapQuery)}&output=embed`

  return (
    <>
      <PageHeader eyebrow="Visit us" title="Store Locator" text="Try on the collections and book a bridal consultation at one of our boutiques." crumbs={[{ label: 'Store Locator' }]} />

      <div className="container-luxe py-12 lg:py-16">
        <div className="mb-8 flex flex-wrap gap-2">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.18em] transition ${city === c ? 'border-charcoal bg-charcoal text-ivory' : 'border-[#ddd4c4] hover:border-charcoal'}`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <ul className="space-y-4 lg:col-span-5">
            {visibleStores.map((store) => {
              const isSelected = store.name === selected.name
              return (
                <li key={store.name}>
                  <button
                    type="button"
                    onClick={() => setSelected(store)}
                    className={`w-full border p-6 text-left transition ${isSelected ? 'border-charcoal bg-ivory' : 'border-[#e6dfd2] hover:border-charcoal/50'}`}
                  >
                    <p className="eyebrow">{store.city}</p>
                    <p className="mt-1 font-serif text-2xl">{store.name}</p>
                    <p className="mt-3 flex gap-2 text-sm text-charcoal-muted">
                      <MapPin size={16} className="mt-0.5 shrink-0" /> {store.address}
                    </p>
                    <p className="mt-2 flex gap-2 text-sm text-charcoal-muted">
                      <Clock size={16} className="mt-0.5 shrink-0" /> {store.hours}
                    </p>
                    <p className="mt-2 flex gap-2 text-sm text-charcoal-muted">
                      <Phone size={16} className="mt-0.5 shrink-0" /> {store.phone}
                    </p>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="lg:col-span-7">
            <div className="sticky top-32">
              <iframe
                key={selected.name}
                title={`Map of ${selected.name}`}
                src={mapSrc}
                className="h-[420px] w-full border-0 grayscale-[30%] lg:h-[560px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selected.mapQuery)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-luxe mt-4"
              >
                <Navigation size={14} /> Get directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
