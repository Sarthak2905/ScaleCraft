// Handles the 4 states every API-driven section has, so pages don't repeat if/else blocks:
//   loading → skeleton | error → message + Retry | empty → message | success → your JSX
//
// <QueryState query={useServices()} skeleton={<CardGridSkeleton />} empty="No services yet.">
//   {(services) => services.map(...)}
// </QueryState>
import { FiAlertTriangle, FiRefreshCw, FiInbox } from 'react-icons/fi'
import { getErrorMessage } from '../../lib/api'

export const ErrorState = ({ error, onRetry }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-red-500/5 border border-red-500/20 rounded-2xl">
    <FiAlertTriangle size={32} className="text-red-400 mb-3" />
    <p className="font-semibold mb-1">Couldn't load this section</p>
    <p className="text-slate-400 text-sm mb-1">Please check your connection and try again.</p>
    {/* Technical detail only while developing — visitors don't need "status code 500" */}
    {import.meta.env.DEV && <p className="text-red-400/70 text-xs font-mono mb-1">{getErrorMessage(error)}</p>}
    <div className="mb-4" />
    {onRetry && (
      <button
        onClick={() => onRetry()}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm hover:bg-slate-700 transition-colors"
      >
        <FiRefreshCw size={14} /> Try again
      </button>
    )}
  </div>
)

export const EmptyState = ({ message = 'Nothing here yet.' }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 text-slate-400">
    <FiInbox size={32} className="mb-3 text-slate-500" />
    <p className="text-sm">{message}</p>
  </div>
)

const QueryState = ({ query, skeleton = null, empty = 'Nothing here yet.', children }) => {
  const { data, isPending, isError, error, refetch } = query

  if (isPending) return skeleton
  if (isError) return <ErrorState error={error} onRetry={refetch} />
  if (Array.isArray(data) && data.length === 0) return empty ? <EmptyState message={empty} /> : null
  return children(data)
}

export default QueryState
