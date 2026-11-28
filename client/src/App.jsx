// Route map. Two separate worlds:
//   /            → PublicLayout (navbar + footer) → public pages
//   /admin/login → standalone login page
//   /admin/*     → ProtectedRoute → AdminLayout (sidebar) → admin pages
//
// Admin pages are LAZY-loaded: their code is split into separate files that only download
// when someone visits /admin. Website visitors never pay for admin code.
import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import Projects from './pages/Projects'
import Clients from './pages/Clients'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import ProtectedRoute, { FullPageSpinner } from './components/admin/ProtectedRoute'

const AdminLayout = lazy(() => import('./layouts/AdminLayout'))
const Login = lazy(() => import('./pages/admin/Login'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Account = lazy(() => import('./pages/admin/Account'))
const AdminNotFound = lazy(() => import('./pages/admin/AdminNotFound'))
const Inquiries = lazy(() => import('./pages/admin/Inquiries'))
const InquiryDetail = lazy(() => import('./pages/admin/InquiryDetail'))
const ResourcePage = lazy(() => import('./components/admin/cms/ResourcePage'))
const Settings = lazy(() => import('./pages/admin/Settings'))

// One generic CMS page serves all 7 content types (see lib/cmsConfig.js)
const CONTENT_RESOURCES = ['services', 'projects', 'team', 'testimonials', 'clients', 'case-studies', 'faqs']

function App() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        {/* ---------- Public website ---------- */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* ---------- Admin ---------- */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="account" element={<Account />} />
            <Route path="inquiries" element={<Inquiries />} />
            <Route path="inquiries/:id" element={<InquiryDetail />} />
            {CONTENT_RESOURCES.map((r) => (
              // key={r}: switching Services → Projects mounts a fresh page (resets search/filters)
              <Route key={r} path={r} element={<ResourcePage key={r} resource={r} />} />
            ))}
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<AdminNotFound />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
