// components/ui/NewsletterForm.jsx
// PURPOSE: email sign-up form used in the home page newsletter band and footer.
// No backend yet: on submit we validate, show a toast and clear the field.
// DATA FLOW: controlled input (value in state) -> submit -> useToast().showToast().
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useToast } from '../../context/ToastContext'

export default function NewsletterForm({ dark = false }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const { showToast } = useToast()

  const handleSubmit = (e) => {
    e.preventDefault()
    // A simple email pattern: something@something.something
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setEmail('')
    showToast('Thank you for subscribing. Look out for our next drop!')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div className={`flex items-center border-b ${dark ? 'border-ivory/40' : 'border-charcoal'}`}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className={`w-full bg-transparent py-3 text-sm outline-none ${dark ? 'text-ivory placeholder:text-ivory/50' : 'placeholder:text-charcoal-muted/60'}`}
        />
        <button type="submit" aria-label="Subscribe" className="p-2 transition hover:translate-x-1">
          <ArrowRight size={18} strokeWidth={1.5} />
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-[#e8a0a0]">{error}</p>}
    </form>
  )
}
