// context/ToastContext.jsx
// PURPOSE: lets ANY component show a small pop-up message ("Added to bag")
// with one function call: showToast('Added to bag').
//
// DATA FLOW: main.jsx wraps the app in <ToastProvider>. Components call
// useToast().showToast(...). The provider keeps a list of messages and renders
// them with React-Bootstrap's <Toast>, which auto-hides each one after 3 s.
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import Toast from 'react-bootstrap/Toast'
import ToastContainer from 'react-bootstrap/ToastContainer'
import { CheckCircle2 } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  // Each toast: { id, message }. An array lets several show at once.
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message) => {
    // Date.now() + Math.random() gives a unique id for React's "key".
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message }])
  }, [])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Fixed container at the bottom centre (the WhatsApp button owns the corner); each toast hides itself after 3 seconds */}
      <ToastContainer position="bottom-center" className="p-3" containerPosition="fixed">
        {toasts.map((toast) => (
          <Toast key={toast.id} onClose={() => dismiss(toast.id)} delay={3000} autohide>
            <Toast.Body className="flex items-center gap-3 px-4 py-3 text-sm">
              <CheckCircle2 size={18} className="shrink-0 text-champagne" />
              <span>{toast.message}</span>
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
