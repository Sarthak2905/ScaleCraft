// Development-only badge (bottom-left) that proves the React app can reach
// Express + MongoDB through the Vite proxy. Never renders in a production build.
import { useEffect, useState } from 'react'
import { checkHealth } from '../lib/api'

const DevApiStatus = () => {
  const [status, setStatus] = useState({ state: 'checking', text: 'API: checking…' })

  useEffect(() => {
    checkHealth()
      .then((data) => setStatus({ state: 'ok', text: `API ✓  DB: ${data.db}` }))
      .catch((err) =>
        setStatus({
          state: 'error',
          text: `API ✗  ${err.response?.data?.db ? `DB: ${err.response.data.db}` : 'server not reachable'}`,
        })
      )
  }, [])

  const color =
    status.state === 'ok'
      ? 'bg-green-600/90'
      : status.state === 'error'
        ? 'bg-red-600/90'
        : 'bg-slate-700/90'

  return (
    <div className={`fixed bottom-4 left-20 z-50 px-3 py-1.5 rounded-full text-xs font-mono text-white shadow-lg ${color}`}>
      {status.text}
    </div>
  )
}

export default DevApiStatus
