const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : '-')

export const formatDateTime = (value) => (value ? dateTimeFormat.format(new Date(value)) : '-')

export const firstName = (fullName = '') => fullName.trim().split(/\s+/)[0] || ''

export function formatFileSize(bytes) {
  if (bytes == null) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
