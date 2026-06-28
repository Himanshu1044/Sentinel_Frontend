import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { incidentAPI } from '../services/api'
import { parseError, timeAgo, getCategoryLabel } from '../utils/helpers'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorAlert from '../components/ErrorAlert'
import toast from 'react-hot-toast'
import { PlusCircle, Trash2, Edit3, AlertTriangle, ChevronRight } from 'lucide-react'

const STATUS_STYLES = {
  pending: 'status-pending',
  approved: 'status-approved',
  rejected: 'status-rejected',
}

export default function MyReportsPage() {
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    incidentAPI.getMine()
      .then(res => setIncidents(res.data.incidents || []))
      .catch(err => setError(parseError(err)))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      await incidentAPI.delete(id)
      setIncidents(prev => prev.filter(i => i.id !== id))
      toast.success('Incident deleted.')
    } catch (err) {
      toast.error(parseError(err))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">My Reports</h1>
          <p className="text-subtle text-sm mt-1">{incidents.length} incident{incidents.length !== 1 ? 's' : ''} reported by you</p>
        </div>
        <Link to="/report" className="btn-primary">
          <PlusCircle size={16} /> New Report
        </Link>
      </div>

      {error && <ErrorAlert message={error} />}

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner text="Loading your reports…" /></div>
      ) : incidents.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <AlertTriangle size={36} className="text-muted mx-auto" />
          <p className="text-subtle">You haven't reported any incidents yet.</p>
          <Link to="/report" className="btn-primary inline-flex mx-auto">
            <PlusCircle size={16} /> Report an Incident
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map(incident => (
            <div
              key={incident.id}
              className="card flex items-start gap-4 hover:border-muted transition-all duration-200 animate-fade-in"
            >
              {/* Status indicator */}
              <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                incident.status === 'approved' ? 'bg-success' :
                incident.status === 'rejected' ? 'bg-accent' : 'bg-warning animate-pulse-dot'
              }`} />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-text truncate">{incident.title}</p>
                    <p className="text-subtle text-sm mt-0.5 line-clamp-1">{incident.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={STATUS_STYLES[incident.status] || STATUS_STYLES.pending}>
                      {(incident.status || 'pending').toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-2 text-xs text-subtle">
                  <span className="capitalize">{getCategoryLabel(incident.category)}</span>
                  <span>·</span>
                  <span>{timeAgo(incident.created_at)}</span>
                  <span>·</span>
                  <span className="font-mono">#{String(incident.id).padStart(4, '0')}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  to={`/incidents/${incident.id}/edit`}
                  className="p-1.5 text-subtle hover:text-text hover:bg-surface rounded-lg transition-all"
                  title="Edit"
                >
                  <Edit3 size={14} />
                </Link>
                <button
                  onClick={() => handleDelete(incident.id, incident.title)}
                  disabled={deletingId === incident.id}
                  className="p-1.5 text-subtle hover:text-accent hover:bg-accent/10 rounded-lg transition-all disabled:opacity-50"
                  title="Delete"
                >
                  {deletingId === incident.id
                    ? <div className="w-3.5 h-3.5 border border-muted border-t-accent rounded-full animate-spin" />
                    : <Trash2 size={14} />}
                </button>
                <Link
                  to={`/incidents/${incident.id}`}
                  className="p-1.5 text-subtle hover:text-text hover:bg-surface rounded-lg transition-all"
                  title="View details"
                >
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
