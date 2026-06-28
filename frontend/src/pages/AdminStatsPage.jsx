import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import { parseError } from '../utils/helpers'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorAlert from '../components/ErrorAlert'
import { AlertTriangle, CheckCircle, Clock, XCircle, Calendar, TrendingUp } from 'lucide-react'

export default function AdminStatsPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    adminAPI.getStats()
      .then(res => setStats(res.data.stats))
      .catch(err => setError(parseError(err)))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading statistics…" /></div>

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text">Admin Dashboard</h1>
        <p className="text-subtle text-sm mt-1">Platform overview and incident statistics.</p>
      </div>

      {error && <ErrorAlert message={error} />}

      {stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <StatCard label="Total Incidents" value={stats.totalIncidents} icon={AlertTriangle} color="text-text" />
            <StatCard label="Pending Review" value={stats.pending} icon={Clock} color="text-warning" />
            <StatCard label="Approved" value={stats.approved} icon={CheckCircle} color="text-success" />
            <StatCard label="Rejected" value={stats.rejected} icon={XCircle} color="text-accent" />
            <StatCard label="Reported Today" value={stats.today} icon={Calendar} color="text-info" />
          </div>

          {/* Breakdown bar */}
          {stats.totalIncidents > 0 && (
            <div className="card space-y-4">
              <h2 className="font-semibold text-text flex items-center gap-2">
                <TrendingUp size={16} className="text-subtle" /> Status Breakdown
              </h2>
              <div className="flex h-3 rounded-full overflow-hidden gap-0.5 bg-muted">
                {stats.approved > 0 && (
                  <div
                    className="bg-success rounded-l-full transition-all"
                    style={{ width: `${(stats.approved / stats.totalIncidents) * 100}%` }}
                    title={`Approved: ${stats.approved}`}
                  />
                )}
                {stats.pending > 0 && (
                  <div
                    className="bg-warning transition-all"
                    style={{ width: `${(stats.pending / stats.totalIncidents) * 100}%` }}
                    title={`Pending: ${stats.pending}`}
                  />
                )}
                {stats.rejected > 0 && (
                  <div
                    className="bg-accent rounded-r-full transition-all"
                    style={{ width: `${(stats.rejected / stats.totalIncidents) * 100}%` }}
                    title={`Rejected: ${stats.rejected}`}
                  />
                )}
              </div>
              <div className="flex gap-4 text-xs text-subtle">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-success inline-block" /> Approved ({Math.round((stats.approved / stats.totalIncidents) * 100)}%)</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-warning inline-block" /> Pending ({Math.round((stats.pending / stats.totalIncidents) * 100)}%)</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-accent inline-block" /> Rejected ({Math.round((stats.rejected / stats.totalIncidents) * 100)}%)</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
