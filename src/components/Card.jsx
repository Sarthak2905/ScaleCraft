import { motion } from 'framer-motion'

const Card = ({ children, className = '', glass = false, hover = true }) => (
  <motion.div
    whileHover={hover ? { y: -6, scale: 1.01 } : undefined}
    transition={{ duration: 0.2 }}
    className={`rounded-2xl p-6 ${glass ? 'bg-glass' : 'bg-slate-800/50 border border-slate-700/50'} ${className}`}
  >
    {children}
  </motion.div>
)

export default Card
