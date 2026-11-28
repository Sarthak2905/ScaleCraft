// Shell for every logged-in admin page: sidebar (drawer on mobile) + top bar + <Outlet />.
import { Suspense, useEffect, useState } from 'react'
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  FiGrid, FiInbox, FiBriefcase, FiFolder, FiUsers, FiMessageSquare, FiAward, FiFileText,
  FiHelpCircle, FiSettings, FiUser, FiLogOut, FiMenu, FiX, FiExternalLink,
} from 'react-icons/fi'
import { useMe, useLogout, useSessionExpiryHandler } from '../hooks/useAuth'
import { useInquiryStats } from '../hooks/useAdmin'

const NAV = [
  { group: null, items: [{ to: '/admin', label: 'Dashboard', icon: FiGrid, end: true }] },
  { group: 'Leads', items: [{ to: '/admin/inquiries', label: 'Inquiries', icon: FiInbox, badge: 'unread' }] },
  {
    group: 'Content',
    items: [
      { to: '/admin/services', label: 'Services', icon: FiBriefcase },
      { to: '/admin/projects', label: 'Projects', icon: FiFolder },
      { to: '/admin/team', label: 'Team', icon: FiUsers },
      { to: '/admin/testimonials', label: 'Testimonials', icon: FiMessageSquare },
      { to: '/admin/clients', label: 'Clients', icon: FiAward },
      { to: '/admin/case-studies', label: 'Case Studies', icon: FiFileText },
      { to: '/admin/faqs', label: 'FAQs', icon: FiHelpCircle },
    ],
  },
  {
    group: 'System',
    items: [
      { to: '/admin/settings', label: 'Site Settings', icon: FiSettings },
      { to: '/admin/account', label: 'My Account', icon: FiUser },
    ],
  },
]

const SidebarContent = ({ unread, onNavigate }) => (
  <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Admin">
    {NAV.map(({ group, items }) => (
      <div key={group || 'main'}>
        {group && <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{group}</p>}
        <ul className="space-y-1">
          {items.map(({ to, label, icon: Icon, end, badge }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive ? 'bg-indigo-600/20 text-white border border-indigo-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`
                }
              >
                <Icon size={16} />
                <span className="flex-1">{label}</span>
                {badge === 'unread' && unread > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-indigo-600 text-white text-[11px] font-semibold flex items-center justify-center" aria-label={`${unread} unread`}>
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </nav>
)

const AdminLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { data: admin } = useMe()
  const { data: stats } = useInquiryStats()
  const logoutMutation = useLogout()
  useSessionExpiryHandler()

  // Keep admin pages out of Google + give the tab a clear title
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const prevTitle = document.title
    document.title = 'Admin · ScaleCraft'
    return () => {
      meta.remove()
      document.title = prevTitle
    }
  }, [])

  useEffect(() => setDrawerOpen(false), [pathname]) // close mobile drawer after navigating

  const handleLogout = () =>
    logoutMutation.mutate(undefined, { onSettled: () => navigate('/admin/login', { replace: true }) })

  const unread = stats?.unread || 0
  const initials = (admin?.name || 'A').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  const brand = (
    <Link to="/admin" className="flex items-center gap-2 px-5 h-16 border-b border-slate-800 flex-shrink-0">
      <span className="text-xl font-bold text-gradient">ScaleCraft</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">Admin</span>
    </Link>
  )

  const footer = (
    <div className="border-t border-slate-800 p-3 flex-shrink-0">
      <div className="flex items-center gap-3 px-2 py-2">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-sm font-bold">{initials}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{admin?.name}</p>
          <p className="text-xs text-slate-500 truncate">{admin?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          title="Log out"
          aria-label="Log out"
          className="p-2 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
        >
          <FiLogOut size={16} />
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-slate-900/80 border-r border-slate-800 z-30">
        {brand}
        <SidebarContent unread={unread} />
        {footer}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="lg:hidden fixed inset-0 bg-black/60 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="lg:hidden fixed inset-y-0 left-0 w-72 max-w-[85%] flex flex-col bg-slate-900 border-r border-slate-800 z-50"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-label="Admin menu"
            >
              <div className="relative">
                {brand}
                <button onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-white">
                  <FiX size={20} />
                </button>
              </div>
              <SidebarContent unread={unread} onNavigate={() => setDrawerOpen(false)} />
              {footer}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 h-16 flex items-center gap-3 px-4 sm:px-6 bg-slate-950/90 backdrop-blur border-b border-slate-800">
          <button onClick={() => setDrawerOpen(true)} aria-label="Open menu" className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white">
            <FiMenu size={22} />
          </button>
          <span className="lg:hidden font-bold text-gradient">ScaleCraft</span>
          <div className="flex-1" />
          <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
            <FiExternalLink size={14} /> <span className="hidden sm:inline">View site</span>
          </a>
        </header>
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl">
          {/* Local Suspense: while a lazy admin page downloads, only THIS area shows a spinner.
              Without it, the app-level Suspense would hide the whole layout (and freeze the
              mobile drawer mid-animation). */}
          <Suspense fallback={<div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
