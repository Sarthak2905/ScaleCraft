import { motion } from 'framer-motion'

const LoadingScreen = () => (
  <div className="fixed inset-0 bg-slate-950 flex items-center justify-center z-50">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <motion.div
        className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      <h2 className="text-2xl font-bold text-gradient">ScaleCraft</h2>
      <p className="text-slate-400 text-sm mt-1">Loading...</p>
    </motion.div>
  </div>
)

export default LoadingScreen
