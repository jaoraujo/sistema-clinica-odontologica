import { useEffect } from 'react'

export default function Toast({ message, onClose, duration = 4000 }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [message, onClose, duration])

  return (
    <div className="lume-toast-area" aria-live="polite">
      {message && <div className="lume-toast">{message}</div>}
    </div>
  )
}
