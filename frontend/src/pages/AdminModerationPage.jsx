import { useState, useEffect, useCallback } from 'react'
import { useSocket } from '../context/SocketContext'
import { adminAPI } from '../services/api'
import { parseError, timeAgo, getCategoryLabel } from '../utils/helpers'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorAlert from '../components/ErrorAlert'
import toast from 'react-hot-toast'
import { Shield, CheckCircle, XCircle, Clock, RefreshCw, MapPin, User } from 'lucide-react'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function AdminModerationPage() {
  const { subscribe } = useSocket()
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionId, setActionId] = useState(null)

  const fetchPending = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminAPI.getPending()
      setIncidents(res.data.incidents || [])
    } catch (err) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchPending() }, [fetchPending])

  useEffect(() => {
    const unsub = subscribe('moderation', (event) => {
      if (event === 'incidentCreated') fetchPending()
    })
    return unsub
  }, [subscribe, fetchPending])

  const handleApprove = async (id) => {
    setActionId(id)
    try {
      await adminAPI.approve(id)
      setIncidents(prev => prev.filter(i => i.id !== id))
      toast.success('Incident approved and published.')
    } catch (err) {
      toast.error(parseError(err))
    } finally {
      setActionId(null)
    }
  }

  const handleReject = async (id) => {
    setActionId(id)
    try {
      await adminAPI.reject(id)
      setIncidents(prev => prev.filter(i => i.id !== id))
      toast.success('Incident rejected.')
    } catch (err) {
      toast.error(parseError(err))
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield size={20} className="text-accent" />
            <h1 className="text-2xl font-bold text-text">Moderation Queue</h1>
          </div>
          <p className="text-subtle text-sm">
            {loading ? 'Loading…' : `${incidents.length} incident${incidents.length !== 1 ? 's' : ''} awaiting review`}
          </p>
        </div>
        <button onClick={fetchPending} disabled={loading} className="btn-secondary py-1.5">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && <ErrorAlert message={error} onClose={() => setError('')} />}

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner text="Loading queue…" /></div>
      ) : incidents.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <CheckCircle size={40} className="text-success mx-auto" />
          <p className="text-text font-medium">Queue is clear!</p>
          <p className="text-subtle text-sm">No incidents are pending review right now.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {incidents.map(incident => (
            <div key={incident.id} className="card space-y-4 animate-fade-in">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="status-pending flex items-center gap-1.5">
                      <Clock size={10} /> PENDING REVIEW
                    </span>
                    <span className="text-subtle font-mono text-xs">#{String(incident.id).padStart(4, '0')}</span>
                  </div>
                  <h3 className="font-semibold text-text">{incident.title}</h3>
                </div>
                <span className="text-xs text-subtle font-mono shrink-0">{timeAgo(incident.created_at)}</span>
              </div>

              {/* Description */}
              <p className="text-subtle text-sm leading-relaxed">{incident.description}</p>

              {/* Image */}
              {incident.image_url && (
                <div className="rounded-lg overflow-hidden border border-border">
                  <img
                    src={incident.image_url}
                    alt="Evidence"
                    className="w-full max-h-64 object-cover"
                  />
                </div>
              )}

              {/* Meta */}
              <div className="flex flex-wrap gap-4 text-xs text-subtle border-t border-border pt-3">
                <span className="capitalize">📁 {getCategoryLabel(incident.category)}</span>
                {incident.latitude && incident.longitude && (
                  <span className="flex items-center gap-1">
                    <MapPin size={10} />
                    {Number(incident.latitude).toFixed(4)}, {Number(incident.longitude).toFixed(4)}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <User size={10} />
                  {incident.username || `User #${incident.user_id}`}
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => handleApprove(incident.id)}
                  disabled={actionId === incident.id}
                  className="flex-1 flex items-center justify-center gap-2 bg-success/10 text-success border border-success/20 hover:bg-success/20 rounded-lg py-2.5 text-sm font-medium transition-all disabled:opacity-50"
                >
                  {actionId === incident.id ? (
                    <div className="w-4 h-4 border-2 border-success/30 border-t-success rounded-full animate-spin" />
                  ) : (
                    <CheckCircle size={15} />
                  )}
                  Approve & Publish
                </button>
                <button
                  onClick={() => handleReject(incident.id)}
                  disabled={actionId === incident.id}
                  className="flex-1 flex items-center justify-center gap-2 bg-accent/10 text-accent border border-accent/20 hover:bg-accent/20 rounded-lg py-2.5 text-sm font-medium transition-all disabled:opacity-50"
                >
                  {actionId === incident.id ? (
                    <div className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                  ) : (
                    <XCircle size={15} />
                  )}
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
