import { Link } from 'react-router-dom'
import PageHeader from '../../components/admin/PageHeader'

const AdminNotFound = () => (
  <div>
    <PageHeader title="Page not found" />
    <div className="bg-slate-900/60 border border-dashed border-slate-700 rounded-2xl p-10 text-center">
      <p className="text-sm text-slate-400">This admin page doesn't exist.</p>
      <Link to="/admin" className="inline-block mt-4 text-sm text-indigo-400 hover:text-indigo-300">← Back to dashboard</Link>
    </div>
  </div>
)

export default AdminNotFound
