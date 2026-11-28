// Overview: lead numbers, pipeline, latest inquiries, content summary.
import { Link } from 'react-router-dom'
import { FiInbox, FiMail, FiTrendingUp, FiAward, FiArrowRight, FiEdit3 } from 'react-icons/fi'
import PageHeader from '../../components/admin/PageHeader'
import QueryState from '../../components/ui/QueryState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useMe } from '../../hooks/useAuth'
import { useInquiryStats, useInquiries, useContentCounts, CONTENT_RESOURCES } from '../../hooks/useAdmin'
import { timeAgo, INQUIRY_STATUS } from '../../lib/format'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const StatCard = ({ icon: Icon, label, value, hint, accent, to }) => {
  const body = (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 h-full hover:border-slate-700 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-slate-400">{label}</span>
        <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${accent}`}><Icon size={16} /></span>
      </div>
      <div className="text-3xl font-bold">{value ?? <Skeleton className="h-8 w-16" />}</div>
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  )
  return to ? <Link to={to}>{body}</Link> : body
}

const Dashboard = () => {
  const { data: admin } = useMe()
  const statsQuery = useInquiryStats()
  const recentQuery = useInquiries({ limit: 5 })
  const contentQueries = useContentCounts()
  const s = statsQuery.data

  const pipeline = s ? Object.entries(s.byStatus).filter(([status]) => status !== 'spam') : []
  const pipelineTotal = pipeline.reduce((sum, [, n]) => sum + n, 0)

  return (
    <div>
      <PageHeader title={`${greeting()}, ${admin?.name?.split(' ')[0] || 'Admin'} 👋`} description="Here's what's happening with ScaleCraft." />

      {/* Lead stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiMail} label="Unread leads" value={s?.unread} hint="Need a reply" accent="bg-indigo-500/15 text-indigo-300" to="/admin/inquiries?unread=true" />
        <StatCard icon={FiTrendingUp} label="Last 7 days" value={s?.lastWeek} hint="New inquiries" accent="bg-sky-500/15 text-sky-300" />
        <StatCard icon={FiInbox} label="Total leads" value={s?.total} hint="Excluding spam" accent="bg-purple-500/15 text-purple-300" to="/admin/inquiries" />
        <StatCard icon={FiAward} label="Won" value={s?.byStatus.won} hint={s && s.total ? `${Math.round((s.byStatus.won / s.total) * 100)}% conversion` : '—'} accent="bg-emerald-500/15 text-emerald-300" />
      </div>
      {statsQuery.isError && <div className="-mt-4 mb-8 text-sm text-red-400">Couldn't load lead stats. <button onClick={() => statsQuery.refetch()} className="underline">Retry</button></div>}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        {/* Recent inquiries */}
        <section className="xl:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <h2 className="font-semibold">Latest inquiries</h2>
            <Link to="/admin/inquiries" className="text-sm text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1">View all <FiArrowRight size={14} /></Link>
          </div>
          <div className="p-2">
            <QueryState
              query={{ ...recentQuery, data: recentQuery.data?.data }}
              skeleton={<div className="space-y-2 p-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-14" />)}</div>}
              empty="No inquiries yet. They'll appear here when someone uses the contact form."
            >
              {(items) => (
                <ul className="divide-y divide-slate-800/70">
                  {items.map((inq) => (
                    <li key={inq._id}>
                      <Link to={`/admin/inquiries/${inq._id}`} className="flex items-center gap-4 px-3 py-3 rounded-lg hover:bg-slate-800/50">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${inq.readAt ? 'bg-transparent' : 'bg-indigo-400'}`} aria-label={inq.readAt ? undefined : 'Unread'} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm truncate ${inq.readAt ? 'text-slate-300' : 'font-semibold'}`}>{inq.name}</span>
                            <span className="text-xs text-slate-500 truncate hidden sm:inline">· {inq.businessType}</span>
                          </div>
                          <p className="text-xs text-slate-500 truncate">{inq.message}</p>
                        </div>
                        <span className={`hidden sm:inline text-[11px] px-2 py-0.5 rounded-full border ${INQUIRY_STATUS[inq.status]?.badge}`}>{INQUIRY_STATUS[inq.status]?.label}</span>
                        <span className="text-xs text-slate-500 whitespace-nowrap">{timeAgo(inq.createdAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </QueryState>
          </div>
        </section>

        {/* Pipeline */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Lead pipeline</h2>
          {!s ? (
            <div className="space-y-3">{[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-6" />)}</div>
          ) : pipelineTotal === 0 ? (
            <p className="text-sm text-slate-500">No leads yet.</p>
          ) : (
            <>
              <div className="flex h-2.5 rounded-full overflow-hidden bg-slate-800 mb-5" aria-hidden="true">
                {pipeline.map(([status, n]) => n > 0 && <div key={status} className={INQUIRY_STATUS[status].bar} style={{ width: `${(n / pipelineTotal) * 100}%` }} />)}
              </div>
              <ul className="space-y-2.5">
                {pipeline.map(([status, n]) => (
                  <li key={status}>
                    <Link to={`/admin/inquiries?status=${status}`} className="flex items-center gap-3 text-sm hover:text-white text-slate-300">
                      <span className={`w-2.5 h-2.5 rounded-sm ${INQUIRY_STATUS[status].bar}`} />
                      <span className="flex-1">{INQUIRY_STATUS[status].label}</span>
                      <span className="font-semibold tabular-nums">{n}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {s.byStatus.spam > 0 && (
                <Link to="/admin/inquiries?status=spam" className="block mt-4 text-xs text-slate-500 hover:text-slate-300">{s.byStatus.spam} in spam →</Link>
              )}
            </>
          )}
        </section>
      </div>

      {/* Content overview */}
      <section>
        <h2 className="font-semibold mb-4">Website content</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {CONTENT_RESOURCES.map(({ resource, label, to }, i) => {
            const q = contentQueries[i]
            const drafts = q.data?.filter((x) => !x.isPublished).length || 0
            return (
              <Link key={resource} to={to} className="group bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-indigo-500/40 transition-colors">
                <div className="flex items-center justify-between text-sm text-slate-400 mb-2">
                  <span>{label}</span>
                  <FiEdit3 size={13} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {q.isPending ? <Skeleton className="h-7 w-10" /> : q.isError ? <span className="text-sm text-red-400">Error</span> : <div className="text-2xl font-bold">{q.data.length}</div>}
                <p className="text-[11px] text-slate-500 mt-1 h-4">{drafts > 0 ? `${drafts} draft${drafts > 1 ? 's' : ''}` : ''}</p>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default Dashboard
