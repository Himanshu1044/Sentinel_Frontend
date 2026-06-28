import { AlertCircle, X } from 'lucide-react'

export default function ErrorAlert({ message, onClose }) {
  if (!message) return null
  return (
    <div className="flex items-start gap-3 bg-accent/10 border border-accent/30 text-accent rounded-lg px-4 py-3 text-sm animate-fade-in">
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="shrink-0 hover:opacity-70">
          <X size={14} />
        </button>
      )}
    </div>
  )
}
