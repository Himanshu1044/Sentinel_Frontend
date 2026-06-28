import { useState, useEffect, useCallback } from 'react'
import { useSocket } from '../context/SocketContext'
import { incidentAPI } from '../services/api'
import { parseError, CATEGORIES } from '../utils/helpers'
import IncidentCard from '../components/IncidentCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorAlert from '../components/ErrorAlert'
import { Search, Filter, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react'

const STATUSES = ['', 'pending', 'approved', 'rejected']

export default function IncidentsPage() {
  const { subscribe } = useSocket()
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalIncidents, setTotalIncidents] = useState(0)
  const [filters, setFilters] = useState({ status: '', category: '', sort: 'newest' })

  const fetchIncidents = useCallback(async (p = page) => {
    setLoading(true)
    setError('')
    try {
      const params = { page: p, limit: 9, sort: filters.sort }
      if (filters.status) params.status = filters.status
      if (filters.category) params.category = filters.category
      const res = await incidentAPI.getAll(params)
      setIncidents(res.data.incidents || [])
      setTotalPages(res.data.totalPages || 1)
      setTotalIncidents(res.data.totalIncidents || 0)
    } catch (err) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }, [page, filters])

  useEffect(() => { fetchIncidents(page) }, [page, filters])

  useEffect(() => {
    const unsub = subscribe('incidents-page', (event) => {
      if (['incidentCreated', 'incidentUpdated', 'incidentDeleted'].includes(event)) {
        fetchIncidents(page)
      }
    })
    return unsub
  }, [subscribe, fetchIncidents, page])

  const handleFilterChange = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }))
    setPage(1)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text">Incident Reports</h1>
        <p className="text-subtle text-sm mt-1">{totalIncidents} incidents in the system</p>
      </div>

      {/* Filters */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 text-sm text-subtle">
          <Filter size={14} />
          <span>Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Status */}
          <div className="flex gap-1 flex-wrap">
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => handleFilterChange('status', s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  filters.status === s
                    ? 'bg-accent text-white border-accent'
                    : 'bg-surface text-subtle border-border hover:border-muted hover:text-text'
                }`}
              >
                {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Statuses'}
              </button>
            ))}
          </div>

          {/* Category */}
          <select
            value={filters.category}
            onChange={e => handleFilterChange('category', e.target.value)}
            className="input-field w-auto text-sm py-1.5"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={filters.sort}
            onChange={e => handleFilterChange('sort', e.target.value)}
            className="input-field w-auto text-sm py-1.5"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {error && <ErrorAlert message={error} onClose={() => setError('')} />}

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner text="Loading incidents…" /></div>
      ) : incidents.length === 0 ? (
        <div className="card text-center py-16">
          <AlertTriangle size={36} className="text-muted mx-auto mb-3" />
          <p className="text-subtle">No incidents match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {incidents.map(incident => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary py-1.5 px-3 text-sm"
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <span className="text-subtle text-sm font-mono">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="btn-secondary py-1.5 px-3 text-sm"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
