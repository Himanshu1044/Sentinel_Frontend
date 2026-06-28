import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { incidentAPI } from '../services/api'
import { parseError, CATEGORIES } from '../utils/helpers'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Save } from 'lucide-react'

export default function EditIncidentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', category: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    incidentAPI.getById(id)
      .then(res => {
        const i = res.data.incident
        setForm({ title: i.title || '', description: i.description || '', category: i.category || '' })
      })
      .catch(err => setError(parseError(err)))
      .finally(() => setLoading(false))
  }, [id])

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const validate = () => {
    if (!form.title.trim()) return 'Title is required.'
    if (form.title.trim().length < 5) return 'Title must be at least 5 characters.'
    if (!form.description.trim()) return 'Description is required.'
    if (form.description.trim().length < 10) return 'Description must be at least 10 characters.'
    if (!form.category) return 'Please select a category.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { setError(err); return }
    setSaving(true)
    try {
      await incidentAPI.update(id, form)
      toast.success('Incident updated successfully.')
      navigate(`/incidents/${id}`)
    } catch (err) {
      setError(parseError(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" /></div>

  return (
    <div className="p-6 max-w-2xl mx-auto animate-fade-in">
      <Link to={`/incidents/${id}`} className="inline-flex items-center gap-2 text-subtle hover:text-text text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Back to Incident
      </Link>

      <h1 className="text-2xl font-bold text-text mb-6">Edit Incident</h1>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label className="block text-sm font-medium text-subtle mb-1.5">Title <span className="text-accent">*</span></label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            className="input-field"
            disabled={saving}
            maxLength={100}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-subtle mb-1.5">Description <span className="text-accent">*</span></label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            className="input-field resize-none"
            disabled={saving}
            maxLength={1000}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-subtle mb-1.5">Category <span className="text-accent">*</span></label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="input-field"
            disabled={saving}
          >
            <option value="">Select category…</option>
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        {error && <ErrorAlert message={error} onClose={() => setError('')} />}

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center py-2.5">
            {saving ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </span>
            ) : (
              <span className="flex items-center gap-2"><Save size={15} /> Save Changes</span>
            )}
          </button>
          <Link to={`/incidents/${id}`} className="btn-secondary px-6 justify-center">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
