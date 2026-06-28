import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { parseError, formatDate } from '../utils/helpers'
import ErrorAlert from '../components/ErrorAlert'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import api from '../services/api'
import {
  User, Mail, Shield, Calendar, Edit3, Save, X,
  AlertTriangle, CheckCircle, Clock, XCircle, Eye
} from 'lucide-react'

// Profile API calls (inline since we're adding to existing api.js)
const profileAPI = {
  get: () => api.get('/api/profile'),
  update: (data) => api.put('/api/profile', data),
  stats: () => api.get('/api/profile/stats'),
}

export default function ProfilePage() {
  const { user: authUser, logout } = useAuth()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [loadingStats, setLoadingStats] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', email: '' })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    profileAPI.get()
      .then(res => {
        const u = res.data.user
        setProfile(u)
        setForm({ name: u.name || u.username || '', email: u.email || '' })
      })
      .catch(err => setError(parseError(err)))
      .finally(() => setLoadingProfile(false))

    profileAPI.stats()
      .then(res => setStats(res.data.stats))
      .catch(() => {}) // stats failure is non-critical
      .finally(() => setLoadingStats(false))
  }, [])

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setFormError('')
  }

  const validate = () => {
    if (!form.name.trim()) return 'Name is required.'
    if (form.name.trim().length < 2) return 'Name must be at least 2 characters.'
    if (!form.email.trim()) return 'Email address is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Please enter a valid email address.'
    return null
  }

  const handleSave = async () => {
    const err = validate()
    if (err) { setFormError(err); return }
    setSaving(true)
    setFormError('')
    try {
      const res = await profileAPI.update({ name: form.name.trim(), email: form.email.trim() })
      setProfile(res.data.user)
      setEditing(false)
      toast.success('Profile updated successfully.')
    } catch (err) {
      setFormError(parseError(err))
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setForm({ name: profile?.name || profile?.username || '', email: profile?.email || '' })
    setFormError('')
    setEditing(false)
  }

  const displayName = profile?.name || profile?.username || authUser?.username || '—'
  const initials = displayName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-text">My Profile</h1>
        <p className="text-subtle text-sm mt-1">Manage your account information and view your activity.</p>
      </div>

      {error && <ErrorAlert message={error} />}

      {/* Profile card */}
      {loadingProfile ? (
        <div className="card flex justify-center py-12"><LoadingSpinner text="Loading profile…" /></div>
      ) : profile && (
        <div className="card space-y-6">
          {/* Avatar + header */}
          <div className="flex items-start gap-5">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
              <span className="text-xl font-bold text-accent">{initials}</span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-text">{displayName}</h2>
                  <p className="text-subtle text-sm">{profile.email}</p>
                </div>
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="btn-secondary text-sm py-1.5 shrink-0"
                  >
                    <Edit3 size={13} /> Edit Profile
                  </button>
                )}
              </div>

              {/* Role + joined */}
              <div className="flex flex-wrap gap-3 mt-3">
                <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-mono ${
                  profile.role === 'admin'
                    ? 'bg-accent/10 text-accent border-accent/20'
                    : 'bg-muted/50 text-subtle border-border'
                }`}>
                  <Shield size={10} />
                  {(profile.role || 'user').toUpperCase()}
                </span>
                {profile.created_at && (
                  <span className="flex items-center gap-1.5 text-xs text-subtle">
                    <Calendar size={11} />
                    Member since {formatDate(profile.created_at).split(',')[0]}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Edit form */}
          {editing && (
            <div className="border-t border-border pt-5 space-y-4 animate-fade-in">
              <h3 className="text-sm font-medium text-text">Edit Information</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-subtle mb-1.5">
                    Full Name <span className="text-accent">*</span>
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="input-field pl-9"
                      disabled={saving}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-subtle mb-1.5">
                    Email Address <span className="text-accent">*</span>
                  </label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      className="input-field pl-9"
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {formError && <ErrorAlert message={formError} onClose={() => setFormError('')} />}

              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-primary py-2"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save size={13} /> Save Changes
                    </span>
                  )}
                </button>
                <button onClick={handleCancel} disabled={saving} className="btn-secondary py-2">
                  <X size={13} /> Cancel
                </button>
              </div>
            </div>
          )}

          {/* Info rows (view mode) */}
          {!editing && (
            <div className="border-t border-border pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                  <User size={14} className="text-subtle" />
                </div>
                <div>
                  <p className="text-xs text-subtle mb-0.5">Full Name</p>
                  <p className="text-sm text-text font-medium">{displayName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                  <Mail size={14} className="text-subtle" />
                </div>
                <div>
                  <p className="text-xs text-subtle mb-0.5">Email Address</p>
                  <p className="text-sm text-text font-medium">{profile.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                  <Shield size={14} className="text-subtle" />
                </div>
                <div>
                  <p className="text-xs text-subtle mb-0.5">Account Role</p>
                  <p className="text-sm text-text font-medium capitalize">{profile.role || 'user'}</p>
                </div>
              </div>
              {profile.created_at && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                    <Calendar size={14} className="text-subtle" />
                  </div>
                  <div>
                    <p className="text-xs text-subtle mb-0.5">Member Since</p>
                    <p className="text-sm text-text font-medium">{formatDate(profile.created_at)}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Stats card */}
      <div>
        <h2 className="text-base font-semibold text-text mb-4 flex items-center gap-2">
          <Eye size={15} className="text-subtle" /> My Reporting Activity
        </h2>

        {loadingStats ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-8 bg-muted rounded mb-2 w-1/2" />
                <div className="h-3 bg-muted/50 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Reports"
              value={stats.totalReports}
              icon={AlertTriangle}
              color="text-text"
            />
            <StatCard
              label="Approved"
              value={stats.approved}
              icon={CheckCircle}
              color="text-success"
              sub={stats.totalReports ? `${Math.round((stats.approved / stats.totalReports) * 100)}% approval rate` : undefined}
            />
            <StatCard
              label="Pending Review"
              value={stats.pending}
              icon={Clock}
              color="text-warning"
            />
            <StatCard
              label="Rejected"
              value={stats.rejected}
              icon={XCircle}
              color="text-accent"
            />
          </div>
        ) : (
          <div className="card text-center py-8">
            <p className="text-subtle text-sm">Could not load statistics.</p>
          </div>
        )}

        {/* Visual bar */}
        {stats && stats.totalReports > 0 && (
          <div className="card mt-4 space-y-3">
            <p className="text-xs text-subtle font-mono uppercase tracking-wider">Report Breakdown</p>
            <div className="flex h-2 rounded-full overflow-hidden gap-0.5 bg-muted">
              {stats.approved > 0 && (
                <div
                  className="bg-success rounded-l-full"
                  style={{ width: `${(stats.approved / stats.totalReports) * 100}%` }}
                />
              )}
              {stats.pending > 0 && (
                <div
                  className="bg-warning"
                  style={{ width: `${(stats.pending / stats.totalReports) * 100}%` }}
                />
              )}
              {stats.rejected > 0 && (
                <div
                  className="bg-accent rounded-r-full"
                  style={{ width: `${(stats.rejected / stats.totalReports) * 100}%` }}
                />
              )}
            </div>
            <div className="flex gap-4 text-xs text-subtle">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-success inline-block" />
                Approved ({stats.approved})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-warning inline-block" />
                Pending ({stats.pending})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-accent inline-block" />
                Rejected ({stats.rejected})
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="card border-accent/20 space-y-3">
        <h3 className="text-sm font-semibold text-accent">Account Actions</h3>
        <p className="text-subtle text-xs">Signing out will clear your session. You'll need to log in again to access the platform.</p>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to sign out?')) logout()
          }}
          className="text-sm text-accent border border-accent/30 hover:bg-accent/10 px-4 py-2 rounded-lg transition-all font-medium"
        >
          Sign out of Sentinel
        </button>
      </div>
    </div>
  )
}
