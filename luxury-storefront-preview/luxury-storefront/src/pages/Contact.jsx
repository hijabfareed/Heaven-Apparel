// pages/Contact.jsx
// PURPOSE: contact details + a contact form (demo: shows a toast on submit).
// DATA FLOW: email/phone/hours from data/site.js. The form is a controlled
// form: one state object holds every field, one handler updates any field.
import { useState } from 'react'
import { Clock, Mail, MessageCircle, Phone } from 'lucide-react'
import { site } from '../data/site'
import { whatsappChatLink } from '../utils/whatsapp'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/ui/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle'

const EMPTY = { name: '', email: '', phone: '', subject: 'Order enquiry', message: '' }

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [sent, setSent] = useState(false)
  const { showToast } = useToast()
  useDocumentTitle('Contact Us')

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    setForm(EMPTY)
    showToast('Message sent. We will reply within 24 hours.')
  }

  const details = [
    { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { icon: Phone, label: 'Phone', value: site.phoneDisplay, href: `tel:${site.phoneLink}` },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with a stylist', href: whatsappChatLink() },
    { icon: Clock, label: 'Hours', value: site.hours },
  ]

  return (
    <>
      <PageHeader eyebrow="Customer care" title="Contact Us" text="Questions about sizing, an order or a bridal appointment? We would love to help." crumbs={[{ label: 'Contact' }]} />

      <div className="container-luxe grid gap-14 py-16 lg:grid-cols-12 lg:py-20">
        <div className="space-y-8 lg:col-span-4">
          {details.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory-deep">
                <Icon size={18} strokeWidth={1.5} className="text-champagne-dark" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-charcoal-muted">{label}</p>
                {href ? (
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="link-underline mt-1 text-base">
                    {value}
                  </a>
                ) : (
                  <p className="mt-1 text-base">{value}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="grid gap-5 bg-ivory p-6 sm:grid-cols-2 sm:p-10 lg:col-span-8">
          <h2 className="text-3xl sm:col-span-2">Send us a message</h2>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" required className="input-luxe" />
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email address" required className="input-luxe" />
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone (optional)" className="input-luxe" />
          <select name="subject" value={form.subject} onChange={handleChange} className="input-luxe">
            <option>Order enquiry</option>
            <option>Bridal appointment</option>
            <option>Sizing help</option>
            <option>Returns &amp; exchanges</option>
            <option>Something else</option>
          </select>
          <textarea name="message" value={form.message} onChange={handleChange} placeholder="How can we help?" required rows={6} className="input-luxe sm:col-span-2" />
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
            <button type="submit" className="btn-luxe">
              Send message
            </button>
            {sent && <p className="text-sm text-champagne-dark">Thank you, your message is on its way.</p>}
          </div>
        </form>
      </div>
    </>
  )
}
