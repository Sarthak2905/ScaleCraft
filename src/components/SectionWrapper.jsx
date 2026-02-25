import { motion } from 'framer-motion'

const SectionWrapper = ({ children, className = '', id = '' }) => (
  <motion.section
    id={id}
    className={`py-20 px-4 max-w-7xl mx-auto ${className}`}
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-100px' }}
    transition={{ duration: 0.6, ease: 'easeOut' }}
  >
    {children}
  </motion.section>
)

export default SectionWrapper
