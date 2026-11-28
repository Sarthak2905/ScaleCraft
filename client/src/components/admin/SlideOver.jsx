// Right-hand panel (full screen on phones) for create/edit forms.
// Esc or clicking the backdrop calls onClose; the parent decides whether that's allowed.
import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'

const SlideOver = ({ open, onClose, title, subtitle, children, footer }) => {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden' // stop the page behind from scrolling
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="slideover-title"
            className="absolute inset-y-0 right-0 w-full sm:max-w-xl bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.22 }}
          >
            <header className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-800">
              <div>
                <h2 id="slideover-title" className="text-lg font-semibold">{title}</h2>
                {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="p-2 -mr-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
                <FiX size={18} />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">{children}</div>
            {footer && <footer className="px-5 sm:px-6 py-4 border-t border-slate-800 bg-slate-900">{footer}</footer>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

export default SlideOver
