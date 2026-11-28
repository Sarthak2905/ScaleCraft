// Small display helpers used across the admin panel.

// "just now", "5m ago", "3h ago", "2d ago", then a date like "12 Nov 2026"
const valid = (date) => date && !Number.isNaN(new Date(date).getTime())

export const timeAgo = (date) => {
  if (!valid(date)) return ''
  const d = new Date(date)
  const s = Math.floor((Date.now() - d.getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`
  return formatDate(d)
}

export const formatDate = (date) =>
  !valid(date) ? '' : new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const formatDateTime = (date) =>
  !valid(date) ? '' : new Date(date).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

// Lead pipeline: label + Tailwind classes per status (badges, bars, filters)
export const INQUIRY_STATUS = {
  new: { label: 'New', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30', bar: 'bg-indigo-500' },
  contacted: { label: 'Contacted', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30', bar: 'bg-sky-500' },
  'in-progress': { label: 'In progress', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30', bar: 'bg-amber-500' },
  won: { label: 'Won', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', bar: 'bg-emerald-500' },
  lost: { label: 'Lost', badge: 'bg-slate-500/15 text-slate-300 border-slate-500/30', bar: 'bg-slate-500' },
  spam: { label: 'Spam', badge: 'bg-red-500/15 text-red-300 border-red-500/30', bar: 'bg-red-500' },
}
