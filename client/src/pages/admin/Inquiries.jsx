// Lead inbox. Filters live in the URL (?status=new&search=raj&page=2) so they survive refresh,
// the back button works, and the dashboard can link straight to "unread" or "won".
import { Link, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { keepPreviousData } from '@tanstack/react-query'
import { FiSearch, FiChevronLeft, FiChevronRight, FiInbox } from 'react-icons/fi'
import PageHeader from '../../components/admin/PageHeader'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/QueryState'
import { useInquiries, useInquiryStats } from '../../hooks/useAdmin'
import { useDebounce } from '../../hooks/useDebounce'
import { timeAgo, formatDateTime, INQUIRY_STATUS } from '../../lib/format'

const TABS = ['', 'new', 'contacted', 'in-progress', 'won', 'lost', 'spam'] // '' = all (except spam)
const PAGE_SIZE = 20

const Inquiries = () => {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const unread = params.get('unread') === 'true'
  const page = Math.max(1, Number(params.get('page')) || 1)

  // Search box is local state; the URL (and the request) update 300ms after typing stops
  const [searchInput, setSearchInput] = useState(params.get('search') || '')
  const search = useDebounce(searchInput, 300)

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)))
    if (!('page' in changes)) next.delete('page') // any filter change → back to page 1
    setParams(next, { replace: true })
  }

  useEffect(() => {
    if ((params.get('search') || '') !== search) update({ search })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const query = { page, limit: PAGE_SIZE, ...(status && { status }), ...(search && { search }), ...(unread && { unread: true }) }
  const listQuery = useInquiries(query, { placeholderData: keepPreviousData })
  const { data: stats } = useInquiryStats()
  const items = listQuery.data?.data || []
  const pagination = listQuery.data?.pagination

  const tabCount = (s) => (!stats ? '' : s === '' ? stats.total : stats.byStatus[s])

  return (
    <div>
      <PageHeader title="Inquiries" description="Leads from the contact form. Open one to reply, add notes or change its status." />

      {/* Status tabs */}
      <div className="flex gap-1 overflow-x-auto pb-2 mb-4 -mx-1 px-1" role="tablist" aria-label="Status">
        {TABS.map((s) => {
          const active = status === s
          return (
            <button
              key={s || 'all'}
              role="tab"
              aria-selected={active}
              onClick={() => update({ status: s })}
              className={`whitespace-nowrap px-3.5 py-2 rounded-lg text-sm border transition ${
                active ? 'bg-slate-800 border-slate-700 text-white' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {s ? INQUIRY_STATUS[s].label : 'All'} <span className="text-xs text-slate-500 ml-1">{tabCount(s)}</span>
            </button>
          )
        })}
      </div>

      {/* Search + unread */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, email, phone or message…"
            aria-label="Search inquiries"
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/60 text-sm cursor-pointer select-none">
          <input type="checkbox" checked={unread} onChange={(e) => update({ unread: e.target.checked ? 'true' : '' })} className="accent-indigo-500" />
          Unread only {stats?.unread > 0 && <span className="text-xs text-indigo-300">({stats.unread})</span>}
        </label>
      </div>

      {/* List */}
      {listQuery.isPending ? (
        <div className="space-y-2">{[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-[72px] rounded-xl" />)}</div>
      ) : listQuery.isError ? (
        <ErrorState error={listQuery.error} onRetry={listQuery.refetch} />
      ) : items.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-700 rounded-2xl text-slate-400">
          <FiInbox size={28} className="mx-auto mb-3 text-slate-600" />
          {search || status || unread ? 'No inquiries match these filters.' : 'No inquiries yet.'}
        </div>
      ) : (
        <ul className={`space-y-2 transition-opacity ${listQuery.isPlaceholderData ? 'opacity-60' : ''}`}>
          {items.map((inq) => {
            const isUnread = !inq.readAt
            return (
              <li key={inq._id}>
                <Link
                  to={`/admin/inquiries/${inq._id}`}
                  className={`flex items-start sm:items-center gap-3 sm:gap-4 px-4 py-3.5 rounded-xl border transition-colors ${
                    isUnread ? 'bg-indigo-950/30 border-indigo-900/60 hover:border-indigo-700/60' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span className={`mt-2 sm:mt-0 w-2 h-2 rounded-full flex-shrink-0 ${isUnread ? 'bg-indigo-400' : 'bg-transparent'}`} aria-label={isUnread ? 'Unread' : undefined} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm ${isUnread ? 'font-semibold text-white' : 'text-slate-200'}`}>{inq.name}</span>
                      <span className="text-xs text-slate-500">{inq.email}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      <span className="text-slate-400">{inq.businessType}{inq.service && ` · ${inq.service}`}</span> — {inq.message}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 sm:gap-4 flex-shrink-0">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${INQUIRY_STATUS[inq.status].badge}`}>{INQUIRY_STATUS[inq.status].label}</span>
                    <span className="text-xs text-slate-500 w-16 text-right" title={formatDateTime(inq.createdAt)}>{timeAgo(inq.createdAt)}</span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <nav className="flex items-center justify-between mt-6 text-sm" aria-label="Pagination">
          <span className="text-slate-500">
            {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => update({ page: page - 1 })} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent">
              <FiChevronLeft /> Prev
            </button>
            <button disabled={page >= pagination.pages} onClick={() => update({ page: page + 1 })} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent">
              Next <FiChevronRight />
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}

export default Inquiries
