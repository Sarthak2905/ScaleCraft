// One inquiry: message, contact actions (email / call / WhatsApp), status, notes, delete.
// Opening it marks it as read on the server (GET /inquiries/:id), so we refresh the badge once.
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiMail, FiPhone, FiMessageCircle, FiTrash2, FiEyeOff, FiSend, FiX } from 'react-icons/fi'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/QueryState'
import { useInquiry, useSetInquiryStatus, useMarkUnread, useAddNote, useDeleteNote, useDeleteInquiry, useRefreshInbox } from '../../hooks/useInquiryAdmin'
import { formatDateTime, timeAgo, INQUIRY_STATUS } from '../../lib/format'

// "+91 98765 43210" → "919876543210"; a bare 10-digit Indian number gets 91 in front
const whatsappNumber = (phone = '') => {
  const digits = phone.replace(/\D/g, '')
  return digits.length === 10 ? `91${digits}` : digits
}

const Card = ({ title, children, className = '' }) => (
  <section className={`bg-slate-900/60 border border-slate-800 rounded-2xl ${className}`}>
    {title && <h2 className="px-5 pt-4 pb-3 text-sm font-semibold text-slate-300">{title}</h2>}
    <div className="px-5 pb-5">{children}</div>
  </section>
)

const InquiryDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: inq, isPending, isError, error, refetch } = useInquiry(id)
  const setStatus = useSetInquiryStatus(id)
  const markUnread = useMarkUnread(id)
  const addNote = useAddNote(id)
  const deleteNote = useDeleteNote(id)
  const del = useDeleteInquiry(id)
  const refreshInbox = useRefreshInbox()
  const [note, setNote] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  // The GET just marked it read → update badge/lists once per inquiry
  const refreshed = useRef(null)
  useEffect(() => {
    if (inq && refreshed.current !== inq._id) {
      refreshed.current = inq._id
      refreshInbox()
    }
  }, [inq, refreshInbox])

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    )
  }
  if (isError) {
    return error.response?.status === 404 ? (
      <div className="text-center py-20">
        <p className="text-slate-400 mb-4">This inquiry doesn't exist (it may have been deleted).</p>
        <Link to="/admin/inquiries" className="text-indigo-400 hover:text-indigo-300 text-sm">← Back to inbox</Link>
      </div>
    ) : (
      <ErrorState error={error} onRetry={refetch} />
    )
  }

  const firstName = inq.name.split(' ')[0]
  const replyHref = `mailto:${inq.email}?subject=${encodeURIComponent('Re: Your inquiry to ScaleCraft')}&body=${encodeURIComponent(`Hi ${firstName},\n\nThanks for reaching out to ScaleCraft!\n\n`)}`
  const waHref = inq.phone && `https://wa.me/${whatsappNumber(inq.phone)}?text=${encodeURIComponent(`Hi ${firstName}, this is ScaleCraft regarding your inquiry.`)}`

  const submitNote = (e) => {
    e.preventDefault()
    if (!note.trim()) return
    addNote.mutate(note.trim(), { onSuccess: () => setNote('') })
  }

  return (
    <div>
      <Link to="/admin/inquiries" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-4">
        <FiArrowLeft /> Inbox
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">{inq.name}</h1>
          <p className="text-sm text-slate-400 mt-1">
            {inq.businessType}{inq.service && ` · interested in ${inq.service}`} · <span title={formatDateTime(inq.createdAt)}>{timeAgo(inq.createdAt)}</span>
          </p>
        </div>
        <span className={`self-start text-xs px-3 py-1 rounded-full border ${INQUIRY_STATUS[inq.status].badge}`}>{INQUIRY_STATUS[inq.status].label}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: message + notes */}
        <div className="lg:col-span-2 space-y-6">
          <Card title="Message">
            <p className="text-slate-200 whitespace-pre-wrap leading-relaxed text-[15px]">{inq.message}</p>
          </Card>

          <Card title={`Internal notes${inq.notes.length ? ` (${inq.notes.length})` : ''}`}>
            <p className="text-xs text-slate-500 -mt-1 mb-4">Only visible to admins. Log calls, quotes and next steps.</p>
            {inq.notes.length > 0 && (
              <ul className="space-y-3 mb-4">
                {[...inq.notes].reverse().map((n) => (
                  <li key={n._id} className="group relative bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3">
                    <p className="text-sm text-slate-200 whitespace-pre-wrap pr-6">{n.text}</p>
                    <p className="text-[11px] text-slate-500 mt-1.5">{[n.authorName || 'Admin', formatDateTime(n.createdAt)].filter(Boolean).join(' · ')}</p>
                    <button
                      onClick={() => deleteNote.mutate(n._id)}
                      disabled={deleteNote.isPending}
                      aria-label="Delete note"
                      className="absolute top-2 right-2 p-1.5 rounded text-slate-500 hover:text-red-300 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition"
                    >
                      <FiX size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={submitNote} className="flex gap-2 items-end">
              <label htmlFor="note" className="sr-only">Add a note</label>
              <textarea
                id="note"
                rows={2}
                maxLength={2000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && submitNote(e)}
                placeholder="e.g. Called — sending a quote on Monday (Ctrl+Enter to save)"
                className="flex-1 bg-slate-800/70 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
              <button type="submit" disabled={!note.trim() || addNote.isPending} aria-label="Add note" className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40">
                <FiSend size={16} />
              </button>
            </form>
          </Card>
        </div>

        {/* Right: contact, status, details, actions */}
        <div className="space-y-6">
          <Card title="Contact">
            <div className="space-y-2">
              <a href={replyHref} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium">
                <FiMail /> Reply by email
              </a>
              {inq.phone && (
                <>
                  <a href={`tel:${inq.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-sm">
                    <FiPhone /> Call {inq.phone}
                  </a>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-emerald-700/50 text-emerald-300 hover:bg-emerald-500/10 text-sm">
                    <FiMessageCircle /> WhatsApp
                  </a>
                </>
              )}
              <p className="text-xs text-slate-500 pt-1 break-all">{inq.email}</p>
            </div>
          </Card>

          <Card title="Status">
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Status">
              {Object.entries(INQUIRY_STATUS).map(([value, { label, badge }]) => {
                const active = inq.status === value
                return (
                  <button
                    key={value}
                    role="radio"
                    aria-checked={active}
                    disabled={setStatus.isPending}
                    onClick={() => !active && setStatus.mutate(value)}
                    className={`px-3 py-2 rounded-lg text-xs border transition ${active ? `${badge} font-semibold` : 'border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'}`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </Card>

          <Card title="Details">
            <dl className="space-y-2.5 text-sm">
              {[
                ['Received', formatDateTime(inq.createdAt)],
                ['Business', inq.businessType],
                ['Service', inq.service || '—'],
                ['Email alert', inq.notificationSent ? 'Sent' : 'Not sent'],
                ['From page', inq.meta?.referrer || '—'],
                ['IP', inq.meta?.ip || '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="text-slate-300 text-right break-all">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <div className="flex gap-2">
            <button
              onClick={() => markUnread.mutate(undefined, { onSuccess: () => navigate('/admin/inquiries') })}
              disabled={markUnread.isPending}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-sm"
            >
              <FiEyeOff size={14} /> Mark unread
            </button>
            <button onClick={() => setConfirmDelete(true)} className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-red-900/60 text-red-300 hover:bg-red-500/10 text-sm">
              <FiTrash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this inquiry?"
        message={`The inquiry from ${inq.name} and its notes will be permanently deleted. Tip: mark it as Spam or Lost instead to keep a record.`}
        loading={del.isPending}
        onConfirm={() => del.mutate(undefined, { onSuccess: () => navigate('/admin/inquiries', { replace: true }) })}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

export default InquiryDetail
