/**
 * Extract a human-readable error message from an Axios error.
 * Maps common HTTP/validation errors to specific, actionable messages.
 */
export function parseError(error) {
  if (!error) return 'Something went wrong. Please try again.'

  // Network error (no response)
  if (!error.response) {
    if (error.code === 'ECONNABORTED') return 'Request timed out. Check your connection and try again.'
    return 'Unable to reach the server. Make sure you are connected to the internet.'
  }

  const { status, data } = error.response
  const serverMsg = data?.message || data?.error

  // Use server message if it's specific and human-readable
  if (serverMsg && typeof serverMsg === 'string' && serverMsg.length < 200) {
    return serverMsg
  }

  // Zod / validation errors — array of issues
  if (Array.isArray(data?.errors)) {
    return data.errors.map((e) => e.message || e.msg).join(', ')
  }

  // Multer / upload errors
  if (serverMsg?.toLowerCase().includes('file too large') || serverMsg?.toLowerCase().includes('size')) {
    return 'File is too large. Maximum allowed size is 5 MB.'
  }
  if (serverMsg?.toLowerCase().includes('field name')) {
    return 'No file was attached. Please select an image before uploading.'
  }
  if (serverMsg?.toLowerCase().includes('file type') || serverMsg?.toLowerCase().includes('mimetype')) {
    return 'Invalid file type. Only JPG, JPEG, PNG, and WEBP images are allowed.'
  }

  // Status-based fallbacks
  switch (status) {
    case 400: return 'Invalid request. Please check your input and try again.'
    case 401: return 'You are not logged in. Please sign in to continue.'
    case 403: return 'You don\'t have permission to perform this action.'
    case 404: return 'The requested resource was not found.'
    case 409: return 'This email address is already registered. Try logging in instead.'
    case 413: return 'File is too large. Maximum allowed size is 5 MB.'
    case 422: return 'Validation failed. Please check all fields and try again.'
    case 429: return 'Too many requests. Please wait a moment and try again.'
    case 500: return 'Server error. Please try again later.'
    case 503: return 'Service is temporarily unavailable. Please try again later.'
    default: return `Unexpected error (${status}). Please try again.`
  }
}

/**
 * Validate a file before upload and return a human-readable error or null.
 */
export function validateImageFile(file) {
  if (!file) return 'Please select an image file.'

  const MAX_SIZE_MB = 5
  const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024
  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.webp']

  const ext = '.' + file.name.split('.').pop().toLowerCase()

  if (!ALLOWED_TYPES.includes(file.type) || !ALLOWED_EXT.includes(ext)) {
    return `"${file.name}" is not a supported image. Only JPG, PNG, and WEBP files are allowed.`
  }

  if (file.size > MAX_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1)
    return `"${file.name}" is ${sizeMB} MB. The maximum allowed file size is ${MAX_SIZE_MB} MB.`
  }

  return null
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export const CATEGORIES = [
  { value: 'accident', label: 'Accident', color: 'text-orange-400' },
  { value: 'fire', label: 'Fire', color: 'text-red-400' },
  { value: 'theft', label: 'Theft', color: 'text-yellow-400' },
  { value: 'assault', label: 'Assault', color: 'text-pink-400' },
  { value: 'vandalism', label: 'Vandalism', color: 'text-purple-400' },
  { value: 'suspicious', label: 'Suspicious Activity', color: 'text-blue-400' },
  { value: 'medical', label: 'Medical Emergency', color: 'text-green-400' },
  { value: 'other', label: 'Other', color: 'text-gray-400' },
]

export function getCategoryLabel(value) {
  return CATEGORIES.find((c) => c.value === value)?.label || value
}
