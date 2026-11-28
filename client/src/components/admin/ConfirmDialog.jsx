// "Are you sure?" modal for destructive actions (replaces window.confirm, which looks
// different in every browser and can't show a loading state).
import { AnimatePresence, motion } from 'framer-motion'
import { FiAlertTriangle } from 'react-icons/fi'

const ConfirmDialog = ({ open, title, message, confirmLabel = 'Delete', tone = 'danger', loading, onConfirm, onCancel }) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div className="absolute inset-0 bg-black/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={loading ? undefined : onCancel} />
        <motion.div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-message"
          className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onKeyDown={(e) => e.key === 'Escape' && !loading && onCancel()}
        >
          <div className={`w-11 h-11 rounded-full flex items-center justify-center mb-4 ${tone === 'danger' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'}`}>
            <FiAlertTriangle size={20} />
          </div>
          <h3 id="confirm-title" className="font-semibold text-lg mb-1">{title}</h3>
          <p id="confirm-message" className="text-sm text-slate-400 mb-6">{message}</p>
          <div className="flex gap-3 justify-end">
            <button autoFocus onClick={onCancel} disabled={loading} className="px-4 py-2 rounded-lg text-sm border border-slate-700 hover:bg-slate-800 disabled:opacity-50">
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className={`px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-70 ${tone === 'danger' ? 'bg-red-600 hover:bg-red-500' : 'bg-amber-600 hover:bg-amber-500'}`}
            >
              {loading ? 'Working…' : confirmLabel}
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
)

export default ConfirmDialog
