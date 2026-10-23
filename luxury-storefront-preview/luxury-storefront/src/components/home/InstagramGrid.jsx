// components/home/InstagramGrid.jsx
// PURPOSE: an Instagram-style grid of photos and "videos" (tiles with a play icon).
// Clicking a tile opens it larger in a React-Bootstrap <Modal>.
//
// DATA FLOW: posts from data/collections.js (instagramPosts). The selected post
// is kept in state; when it is not null the Modal is shown.
import { useState } from 'react'
import Modal from 'react-bootstrap/Modal'
import { Play } from 'lucide-react'
import { instagramPosts } from '../../data/collections'
import { site } from '../../data/site'
import SectionHeading from '../ui/SectionHeading'
import SmartImage from '../ui/SmartImage'
import SocialIcon from '../ui/SocialIcons'

export default function InstagramGrid() {
  // null = nothing open. Otherwise holds the clicked post object.
  const [selected, setSelected] = useState(null)
  const instagram = site.socials.find((s) => s.name === 'Instagram')

  return (
    <section className="bg-ivory py-20 lg:py-28">
      <div className="container-luxe">
        <SectionHeading eyebrow="@heavenapparel" title="Follow the Story">
          <a href={instagram.href} target="_blank" rel="noreferrer" className="link-underline mt-2 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em]">
            <SocialIcon name="Instagram" size={16} /> Follow us on Instagram
          </a>
        </SectionHeading>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {instagramPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => setSelected(post)}
              className="group relative aspect-square overflow-hidden"
              aria-label={post.caption}
            >
              <SmartImage fallbackLabel="" src={post.image} alt={post.caption} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 flex items-center justify-center bg-charcoal/0 transition group-hover:bg-charcoal/40">
                <span className="opacity-0 transition group-hover:opacity-100">
                  <SocialIcon name="Instagram" size={26} />
                </span>
              </div>
              {post.video && (
                <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-ivory/90 text-charcoal">
                  <Play size={14} className="ml-0.5 fill-charcoal" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* show={Boolean(selected)} converts the object/null into true/false */}
      <Modal show={Boolean(selected)} onHide={() => setSelected(null)} centered size="lg">
        {selected && (
          <>
            <Modal.Header closeButton className="border-0" />
            <Modal.Body className="px-6 pb-8 pt-0">
              <div className="relative">
                <SmartImage src={selected.image} alt={selected.caption} className="max-h-[70vh] w-full object-cover" />
                {selected.video && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ivory/90">
                      <Play size={24} className="ml-1 fill-charcoal" />
                    </span>
                  </span>
                )}
              </div>
              <p className="mt-4 font-serif text-2xl">{selected.caption}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-charcoal-muted">@heavenapparel</p>
            </Modal.Body>
          </>
        )}
      </Modal>
    </section>
  )
}
