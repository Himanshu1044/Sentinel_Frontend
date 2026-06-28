import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { incidentAPI } from '../services/api'
import { parseError, validateImageFile, formatDate, getCategoryLabel } from '../utils/helpers'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorAlert from '../components/ErrorAlert'
import toast from 'react-hot-toast'
import {
  ArrowLeft, MapPin, Clock, Tag, User, Trash2, Edit3,
  Upload, Image, CheckCircle, XCircle, AlertTriangle
} from 'lucide-react'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const STATUS_MAP = {
  pending: { cls: 'status-pending', label: 'PENDING', icon: AlertTriangle },
  approved: { cls: 'status-approved', label: 'APPROVED', icon: CheckCircle },
  rejected: { cls: 'status-rejected', label: 'REJECTED', icon: XCircle },
}

export default function IncidentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [incident, setIncident] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    incidentAPI.getById(id)
      .then(res => setIncident(res.data.incident))
      .catch(err => setError(parseError(err)))
      .finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this incident? This action cannot be undone.')) return
    setDeleting(true)
    try {
      await incidentAPI.delete(id)
      toast.success('Incident deleted successfully.')
      navigate('/my-reports')
    } catch (err) {
      toast.error(parseError(err))
      setDeleting(false)
    }
  }

  const handleUpload = async (file) => {
    setUploadError('')
    const validationErr = validateImageFile(file)
    if (validationErr) { setUploadError(validationErr); return }

    setUploading(true)
    const formData = new FormData()
    formData.append('image', file)
    try {
      const res = await incidentAPI.uploadImage(id, formData)
      setIncident(prev => ({ ...prev, image_url: res.data.imageUrl }))
      toast.success('Evidence image uploaded successfully.')
    } catch (err) {
      setUploadError(parseError(err))
    } finally {
      setUploading(false)
    }
  }

  const handleFileInput = (e) => {
    const file = e.target.files?.[0]
    if (file) handleUpload(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleUpload(file)
  }

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" text="Loading incident…" /></div>
  if (error) return <div className="p-6"><ErrorAlert message={error} /></div>
  if (!incident) return null

  const status = STATUS_MAP[incident.status] || STATUS_MAP.pending
  const StatusIcon = status.icon
  const isOwner = user?.id === incident.user_id
  const isAdmin = user?.role === 'admin'
  const canUpload = isOwner || isAdmin

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Back */}
      <Link to="/incidents" className="inline-flex items-center gap-2 text-subtle hover:text-text text-sm transition-colors">
        <ArrowLeft size={14} /> Back to Incidents
      </Link>

      {/* Header card */}
      <div className="card space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={status.cls}>
                <StatusIcon size={10} className="inline mr-1" />
                {status.label}
              </span>
              <span className="text-subtle font-mono text-xs">#{String(incident.id).padStart(4, '0')}</span>
            </div>
            <h1 className="text-xl font-bold text-text">{incident.title}</h1>
          </div>
          {(isOwner || isAdmin) && (
            <div className="flex gap-2 shrink-0">
              {isOwner && (
                <Link to={`/incidents/${id}/edit`} className="btn-secondary text-sm py-1.5">
                  <Edit3 size={13} /> Edit
                </Link>
              )}
              {(isOwner || isAdmin) && (
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center gap-1.5 text-sm text-accent border border-accent/30 hover:bg-accent/10 px-3 py-1.5 rounded-lg transition-all disabled:opacity-50"
                >
                  <Trash2 size={13} />
                  {deleting ? 'Deleting…' : 'Delete'}
                </button>
              )}
            </div>
          )}
        </div>

        <p className="text-subtle leading-relaxed">{incident.description}</p>

        {/* Meta grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-border">
          <div>
            <p className="text-xs text-subtle mb-0.5">Category</p>
            <div className="flex items-center gap-1.5 text-sm text-text">
              <Tag size={12} className="text-subtle" />
              <span className="capitalize">{getCategoryLabel(incident.category)}</span>
            </div>
          </div>
          <div>
            <p className="text-xs text-subtle mb-0.5">Reported by</p>
            <div className="flex items-center gap-1.5 text-sm text-text">
              <User size={12} className="text-subtle" />
              <span>{incident.username || `User #${incident.user_id}`}</span>
            </div>
          </div>
          <div>
            <p className="text-xs text-subtle mb-0.5">Reported at</p>
            <div className="flex items-center gap-1.5 text-sm text-text">
              <Clock size={12} className="text-subtle" />
              <span className="text-xs">{formatDate(incident.created_at)}</span>
            </div>
          </div>
          {incident.latitude && incident.longitude && (
            <div>
              <p className="text-xs text-subtle mb-0.5">Location</p>
              <div className="flex items-center gap-1.5 text-sm text-text">
                <MapPin size={12} className="text-subtle" />
                <span className="font-mono text-xs">
                  {Number(incident.latitude).toFixed(4)}, {Number(incident.longitude).toFixed(4)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Evidence section */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <Image size={16} className="text-subtle" />
          <h2 className="font-semibold text-text">Evidence</h2>
        </div>

        {incident.image_url ? (
          <div className="rounded-lg overflow-hidden border border-border">
            <img
             src={incident.image_url}
              alt="Evidence"
              className="w-full max-h-96 object-cover"
            />
            <div className="px-3 py-2 bg-surface flex items-center justify-between">
              <span className="text-xs text-subtle">Attached evidence image</span>
              <a
                href={incident.image_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-accent hover:underline"
              >
                Open full size ↗
              </a>
            </div>
          </div>
        ) : (
          <p className="text-subtle text-sm">No evidence image attached.</p>
        )}

        {canUpload && (
          <div className="space-y-2">
            <p className="text-xs text-subtle">{incident.image_url ? 'Replace evidence image' : 'Attach evidence image'}</p>

            {uploadError && <ErrorAlert message={uploadError} onClose={() => setUploadError('')} />}

            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragOver ? 'border-accent bg-accent/5' : 'border-border hover:border-muted'
                }`}
            >
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploading}
              />
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-6 h-6 border-2 border-muted border-t-accent rounded-full animate-spin" />
                  <p className="text-sm text-subtle">Uploading evidence…</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 pointer-events-none">
                  <Upload size={24} className="text-subtle" />
                  <p className="text-sm text-subtle">
                    Drag & drop or <span className="text-accent">browse</span>
                  </p>
                  <p className="text-xs text-muted">JPG, PNG, WEBP · Max 5 MB</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
