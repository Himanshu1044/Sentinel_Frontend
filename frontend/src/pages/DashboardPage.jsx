import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'
import { incidentAPI } from '../services/api'
import { parseError, timeAgo, getCategoryLabel } from '../utils/helpers'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorAlert from '../components/ErrorAlert'
import { AlertTriangle, CheckCircle, Clock, PlusCircle, Radio, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuth()
  const { connected, subscribe } = useSocket()
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [liveEvents, setLiveEvents] = useState([])

  const fetchRecent = useCallback(async () => {
    try {
      const res = await incidentAPI.getAll({ page: 1, limit: 6, sort: 'newest' })
      setIncidents(res.data.incidents || [])
    } catch (err) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchRecent() }, [fetchRecent])

  useEffect(() => {
    const unsub = subscribe('dashboard', (event, data) => {
      const messages = {
        incidentCreated: `New incident reported: "${data?.title || 'Unknown'}"`,
        incidentUpdated: `Incident updated: "${data?.title || 'Unknown'}"`,
        incidentDeleted: `An incident was removed from the system`,
      }
      setLiveEvents((prev) => [
        { id: Date.now(), msg: messages[event] || event, time: new Date() },
        ...prev.slice(0, 4),
      ])
      if (event === 'incidentCreated' || event === 'incidentDeleted') fetchRecent()
    })
    return unsub
  }, [subscribe, fetchRecent])

  const approved = incidents.filter((i) => i.status === 'approved').length
  const pending = incidents.filter((i) => i.status === 'pending').length

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">
            Welcome back, <span className="text-accent">{user?.username}</span>
          </h1>
          <p className="text-subtle text-sm mt-1">
            Here's what's happening in your area right now.
          </p>
        </div>
        <Link to="/report" className="btn-primary shrink-0">
          <PlusCircle size={16} />
          <span className="hidden sm:inline">Report Incident</span>
        </Link>
      </div>

      {/* Live connection banner */}
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm ${
        connected
          ? 'bg-success/5 border-success/20 text-success'
          : 'bg-muted/20 border-border text-subtle'
      }`}>
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-success animate-pulse-dot' : 'bg-muted'}`} />
        {connected
          ? 'Live feed active — incident updates appear in real time'
          : 'Connecting to live feed…'}
      </div>

      {/* Live events feed */}
      {liveEvents.length > 0 && (
        <div className="card border-accent/20 bg-accent/5 space-y-2">
          <div className="flex items-center gap-2 mb-3">
            <Radio size={14} className="text-accent" />
            <span className="text-xs font-mono text-accent uppercase tracking-wider">Live Activity</span>
          </div>
          {liveEvents.map((ev) => (
            <div key={ev.id} className="flex items-center gap-3 text-sm animate-slide-in">
              <div className="live-dot shrink-0" />
              <span className="text-text flex-1">{ev.msg}</span>
              <span className="text-subtle text-xs font-mono shrink-0">{timeAgo(ev.time)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Loaded" value={incidents.length} icon={AlertTriangle} color="text-accent" />
        <StatCard label="Approved" value={approved} icon={CheckCircle} color="text-success" />
        <StatCard label="Pending Review" value={pending} icon={Clock} color="text-warning" />
        <StatCard label="Live Status" value={connected ? 'ON' : 'OFF'} icon={TrendingUp} color={connected ? 'text-success' : 'text-subtle'} sub={connected ? 'Real-time updates active' : 'Not connected'} />
      </div>

      {/* Recent incidents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-text">Recent Incidents</h2>
          <Link to="/incidents" className="text-sm text-accent hover:underline">View all →</Link>
        </div>

        {error && <ErrorAlert message={error} />}

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner text="Loading incidents…" /></div>
        ) : incidents.length === 0 ? (
          <div className="card text-center py-12">
            <AlertTriangle size={32} className="text-muted mx-auto mb-3" />
            <p className="text-subtle">No incidents reported yet.</p>
            <Link to="/report" className="text-accent text-sm hover:underline mt-2 inline-block">
              Be the first to report one →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {incidents.map((incident) => (
              <Link
                key={incident.id}
                to={`/incidents/${incident.id}`}
                className="card flex items-start gap-4 hover:border-muted transition-all duration-200 group block"
              >
                <div className="mt-0.5">
                  <div className={`w-2 h-2 rounded-full ${
                    incident.status === 'approved' ? 'bg-success' :
                    incident.status === 'rejected' ? 'bg-accent' : 'bg-warning animate-pulse-dot'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-sm text-text truncate group-hover:text-accent transition-colors">{incident.title}</p>
                    <span className="text-xs text-subtle font-mono shrink-0">#{String(incident.id).padStart(4, '0')}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-subtle">
                    <span className="capitalize">{getCategoryLabel(incident.category)}</span>
                    <span>·</span>
                    <span>{timeAgo(incident.created_at)}</span>
                  </div>
                </div>
                <span className={`text-xs font-mono shrink-0 px-2 py-0.5 rounded-full border ${
                  incident.status === 'approved' ? 'text-success bg-success/10 border-success/20' :
                  incident.status === 'rejected' ? 'text-accent bg-accent/10 border-accent/20' :
                  'text-warning bg-warning/10 border-warning/20'
                }`}>{incident.status?.toUpperCase()}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
