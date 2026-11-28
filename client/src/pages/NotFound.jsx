import { Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'

const NotFound = () => (
  <div className="pt-20 min-h-[70vh] flex items-center justify-center px-4 text-center">
    <div>
      <p className="text-8xl font-extrabold text-gradient mb-4">404</p>
      <h1 className="text-2xl font-bold mb-2">Page not found</h1>
      <p className="text-slate-400 mb-8">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-medium">
        <FiArrowLeft /> Back to home
      </Link>
    </div>
  </div>
)

export default NotFound
