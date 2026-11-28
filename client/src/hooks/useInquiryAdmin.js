// Inquiry inbox hooks (detail view + actions)
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { fetchInquiry, setInquiryStatus, markInquiryUnread, addInquiryNote, deleteInquiryNote, deleteInquiry } from '../api/cms.api'
import { getErrorMessage } from '../lib/api'
import { INQUIRY_STATUS } from '../lib/format'

const detailKey = (id) => ['admin', 'inquiries', 'detail', id]
// Lists + stats (badge, dashboard) all live under ['admin','inquiries']
const refreshInbox = (qc) => qc.invalidateQueries({ queryKey: ['admin', 'inquiries'], predicate: (q) => q.queryKey[2] !== 'detail' })

// staleTime 0: every visit re-fetches, which is also what marks it "read" on the server
export const useInquiry = (id) => useQuery({ queryKey: detailKey(id), queryFn: () => fetchInquiry(id), staleTime: 0, retry: (n, err) => err.response?.status !== 404 && n < 1 })

// Every action returns the updated inquiry → put it straight into the detail cache (no refetch)
const useInquiryAction = (id, fn, successMessage) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (inquiry, vars) => {
      if (inquiry) qc.setQueryData(detailKey(id), inquiry)
      const msg = typeof successMessage === 'function' ? successMessage(vars) : successMessage
      if (msg) toast.success(msg)
      refreshInbox(qc)
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })
}

export const useSetInquiryStatus = (id) =>
  useInquiryAction(id, (status) => setInquiryStatus(id, status), (status) => `Marked as ${INQUIRY_STATUS[status].label}`)
export const useMarkUnread = (id) => useInquiryAction(id, () => markInquiryUnread(id), 'Marked as unread')
export const useAddNote = (id) => useInquiryAction(id, (text) => addInquiryNote(id, text), 'Note added')
export const useDeleteNote = (id) => useInquiryAction(id, (noteId) => deleteInquiryNote(id, noteId), 'Note deleted')

export const useDeleteInquiry = (id) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => deleteInquiry(id),
    onSuccess: () => {
      qc.removeQueries({ queryKey: detailKey(id) })
      refreshInbox(qc)
      toast.success('Inquiry deleted')
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })
}

// Called once when an inquiry is opened (the GET marks it read) → refresh badge & lists
export const useRefreshInbox = () => {
  const qc = useQueryClient()
  return () => refreshInbox(qc)
}
