import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { incidentAPI } from '../services/api'
import { parseError, validateImageFile, CATEGORIES } from '../utils/helpers'
import ErrorAlert from '../components/ErrorAlert'
import toast from 'react-hot-toast'
import { MapPin, Upload, Send, X } from 'lucide-react'

export default function ReportPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', category: '', latitude: '', longitude: '',
  })
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageError, setImageError] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [locating, setLocating] = useState(false)

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleImageSelect = (file) => {
    setImageError('')
    const err = validateImageFile(file)
    if (err) { setImageError(err); return }
    setImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleFileInput = (e) => {
    const file = e.target.files?.[0]
    if (file) handleImageSelect(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleImageSelect(file)
  }

  const removeImage = () => {
    setImage(null)
    setImagePreview(null)
    setImageError('')
  }

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }))
        setLocating(false)
        toast.success('Location detected.')
      },
      (err) => {
        const messages = {
          1: 'Location access denied. Please allow location access in your browser settings.',
          2: 'Could not determine your location. Please enter coordinates manually.',
          3: 'Location request timed out. Please try again or enter manually.',
        }
        setError(messages[err.code] || 'Failed to get location.')
        setLocating(false)
      }
    )
  }

  const validate = () => {
    if (!form.title.trim()) return 'Incident title is required.'
    if (form.title.trim().length < 5) return 'Title must be at least 5 characters.'
    if (!form.description.trim()) return 'Please describe the incident.'
    if (form.description.trim().length < 10) return 'Description must be at least 10 characters.'
    if (!form.category) return 'Please select an incident category.'
    if (form.latitude && isNaN(Number(form.latitude))) return 'Latitude must be a valid number.'
    if (form.longitude && isNaN(Number(form.longitude))) return 'Longitude must be a valid number.'
    if (form.latitude && (Number(form.latitude) < -90 || Number(form.latitude) > 90))
      return 'Latitude must be between -90 and 90.'
    if (form.longitude && (Number(form.longitude) < -180 || Number(form.longitude) > 180))
      return 'Longitude must be between -180 and 180.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { setError(err); return }

    setLoading(true)
    setError('')
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
      }
      if (form.latitude) payload.latitude = Number(form.latitude)
      if (form.longitude) payload.longitude = Number(form.longitude)

      const res = await incidentAPI.create(payload)
      const incidentId = res.data.incident?.id

      // Upload image if selected
      if (image && incidentId) {
        try {
          const fd = new FormData()
          fd.append('image', image)
          await incidentAPI.uploadImage(incidentId, fd)
        } catch (uploadErr) {
          toast.error('Incident created but image upload failed: ' + parseError(uploadErr))
          navigate(`/incidents/${incidentId}`)
          return
        }
      }

      toast.success('Incident reported successfully. It is now pending review.')
      navigate(incidentId ? `/incidents/${incidentId}` : '/my-reports')
    } catch (err) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">Report an Incident</h1>
        <p className="text-subtle text-sm mt-1">
          Your report will be reviewed by our team. Be as specific as possible.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-subtle mb-1.5">
            Incident Title <span className="text-accent">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Road Accident near Market Chowk"
            className="input-field"
            disabled={loading}
            maxLength={100}
          />
          <p className="text-xs text-muted mt-1 text-right">{form.title.length}/100</p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-subtle mb-1.5">
            Description <span className="text-accent">*</span>
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Describe what happened, when it occurred, and any other relevant details…"
            className="input-field resize-none"
            disabled={loading}
            maxLength={1000}
          />
          <p className="text-xs text-muted mt-1 text-right">{form.description.length}/1000</p>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-subtle mb-1.5">
            Category <span className="text-accent">*</span>
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="input-field"
            disabled={loading}
          >
            <option value="">Select incident type…</option>
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-subtle">
              Location <span className="text-muted text-xs">(optional)</span>
            </label>
            <button
              type="button"
              onClick={detectLocation}
              disabled={locating || loading}
              className="flex items-center gap-1.5 text-xs text-accent hover:underline disabled:opacity-50"
            >
              <MapPin size={12} />
              {locating ? 'Detecting…' : 'Use my location'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              name="latitude"
              value={form.latitude}
              onChange={handleChange}
              placeholder="Latitude (e.g. 29.3909)"
              className="input-field"
              step="any"
              disabled={loading}
            />
            <input
              type="number"
              name="longitude"
              value={form.longitude}
              onChange={handleChange}
              placeholder="Longitude (e.g. 76.9635)"
              className="input-field"
              step="any"
              disabled={loading}
            />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-subtle mb-1.5">
            Evidence Image <span className="text-muted text-xs">(optional)</span>
          </label>

          {imageError && <ErrorAlert message={imageError} onClose={() => setImageError('')} />}

          {imagePreview ? (
            <div className="relative rounded-xl overflow-hidden border border-border group">
              <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={removeImage}
                  className="flex items-center gap-2 bg-accent text-white text-sm px-4 py-2 rounded-lg"
                >
                  <X size={14} /> Remove Image
                </button>
              </div>
              <div className="px-3 py-2 bg-surface flex justify-between items-center">
                <span className="text-xs text-subtle truncate">{image?.name}</span>
                <span className="text-xs text-muted shrink-0 ml-2">
                  {(image?.size / (1024 * 1024)).toFixed(1)} MB
                </span>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-all ${
                dragOver ? 'border-accent bg-accent/5' : 'border-border hover:border-muted hover:bg-surface/50'
              }`}
            >
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={loading}
              />
              <Upload size={28} className="text-subtle mx-auto mb-3" />
              <p className="text-sm text-subtle">
                Drag & drop evidence photo or <span className="text-accent">browse files</span>
              </p>
              <p className="text-xs text-muted mt-1">JPG, PNG, WEBP · Maximum 5 MB</p>
            </div>
          )}
        </div>

        {error && <ErrorAlert message={error} onClose={() => setError('')} />}

        {/* Notice */}
        <div className="bg-info/5 border border-info/20 rounded-lg px-4 py-3 text-xs text-subtle">
          <strong className="text-info">Note:</strong> All reports are reviewed by our moderation team before being published. False or misleading reports may result in account suspension.
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center py-3"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Submitting report…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Send size={16} />
              Submit Incident Report
            </span>
          )}
        </button>
      </form>
    </div>
  )
}
