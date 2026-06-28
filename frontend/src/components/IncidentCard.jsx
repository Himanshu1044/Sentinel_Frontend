import { Link } from 'react-router-dom'
import { MapPin, Clock, Tag, ChevronRight } from 'lucide-react'
import { timeAgo, getCategoryLabel } from '../utils/helpers'

const STATUS_MAP = {
  pending: { cls: 'status-pending', label: 'PENDING' },
  approved: { cls: 'status-approved', label: 'APPROVED' },
  rejected: { cls: 'status-rejected', label: 'REJECTED' },
}

export default function IncidentCard({ incident, showActions, onApprove, onReject }) {
  const status = STATUS_MAP[incident.status] || STATUS_MAP.pending

  return (
    <div className="card hover:border-muted transition-all duration-200 animate-fade-in group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={status.cls}>{status.label}</span>
            {incident.status === 'pending' && (
              <span className="live-dot" title="Awaiting review" />
            )}
          </div>
          <h3 className="font-semibold text-text text-sm leading-tight truncate">{incident.title}</h3>
        </div>
        <span className="font-mono text-xs text-subtle shrink-0">#{String(incident.id).padStart(4, '0')}</span>
      </div>

      {/* Description */}
      <p className="text-subtle text-sm leading-relaxed line-clamp-2 mb-4">
        {incident.description}
      </p>

      {/* Image preview */}
      {incident.image_url && (
        <div className="mb-4 rounded-lg overflow-hidden border border-border h-36">
          <img
            src={incident.image_url}
            alt="Evidence"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Meta */}
      <div className="flex flex-wrap gap-3 text-xs text-subtle mb-4">
        <div className="flex items-center gap-1.5">
          <Tag size={12} />
          <span className="capitalize">{getCategoryLabel(incident.category)}</span>
        </div>
        {incident.latitude && incident.longitude && (
          <div className="flex items-center gap-1.5">
            <MapPin size={12} />
            <span className="font-mono">{Number(incident.latitude).toFixed(4)}, {Number(incident.longitude).toFixed(4)}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Clock size={12} />
          <span>{timeAgo(incident.created_at)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {!showActions && (
          <Link
            to={`/incidents/${incident.id}`}
            className="flex-1 flex items-center justify-center gap-1.5 text-xs text-subtle hover:text-text border border-border hover:border-muted rounded-lg py-2 transition-all"
          >
            View Details <ChevronRight size={12} />
          </Link>
        )}
        {showActions && (
          <>
            <button
              onClick={() => onApprove?.(incident.id)}
              className="flex-1 text-xs bg-success/10 text-success border border-success/20 hover:bg-success/20 rounded-lg py-2 font-medium transition-all"
            >
              Approve
            </button>
            <button
              onClick={() => onReject?.(incident.id)}
              className="flex-1 text-xs bg-accent/10 text-accent border border-accent/20 hover:bg-accent/20 rounded-lg py-2 font-medium transition-all"
            >
              Reject
            </button>
            <Link
              to={`/incidents/${incident.id}`}
              className="text-xs text-subtle hover:text-text border border-border hover:border-muted rounded-lg px-3 py-2 transition-all"
            >
              <ChevronRight size={14} />
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
