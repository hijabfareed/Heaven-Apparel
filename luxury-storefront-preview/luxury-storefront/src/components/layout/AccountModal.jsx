// components/layout/AccountModal.jsx
// PURPOSE: a sign-in / create-account dialog using React-Bootstrap's <Modal>.
// There is no backend yet, so submitting just shows a toast message.
//
// DATA FLOW: Header owns "show". The form fields are "controlled inputs": their
// value lives in React state and every keystroke calls setForm().
import { useState } from 'react'
import Modal from 'react-bootstrap/Modal'
import { useToast } from '../../context/ToastContext'

export default function AccountModal({ show, onHide }) {
  const { showToast } = useToast()
  const [mode, setMode] = useState('signin') // 'signin' or 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  // One change handler for every input: [e.target.name] is a "computed key",
  // so the input's name attribute decides which field we update.
  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault() // stop the browser from reloading the page
    showToast(mode === 'signin' ? `Welcome back${form.email ? `, ${form.email}` : ''}` : 'Account created. Welcome!')
    setForm({ name: '', email: '', password: '' })
    onHide()
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton className="border-0 px-8 pb-0 pt-6" />
      <Modal.Body className="px-8 pb-10 pt-0">
        <p className="eyebrow text-center">My Account</p>
        <h2 className="mb-6 mt-2 text-center text-4xl">{mode === 'signin' ? 'Welcome back' : 'Join the atelier'}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" className="input-luxe" required />
          )}
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email address" className="input-luxe" required />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" className="input-luxe" required minLength={6} />
          <button type="submit" className="btn-luxe w-full">
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal-muted">
          {mode === 'signin' ? 'New here?' : 'Already have an account?'}{' '}
          <button type="button" className="link-underline font-medium text-charcoal" onClick={() => setMode(mode === 'signin' ? 'register' : 'signin')}>
            {mode === 'signin' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </Modal.Body>
    </Modal>
  )
}
