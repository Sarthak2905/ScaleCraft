// Used on both Home and Clients pages (was duplicated before).
import { motion } from 'framer-motion'
import { FiStar } from 'react-icons/fi'
import Avatar from './ui/Avatar'

const TestimonialCard = ({ testimonial: t, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className="bg-glass rounded-2xl p-6"
  >
    <div className="flex gap-1 mb-4" aria-label={`${t.rating} out of 5 stars`}>
      {Array.from({ length: t.rating || 5 }).map((_, i) => (
        <FiStar key={i} className="text-yellow-400 fill-yellow-400" size={16} />
      ))}
    </div>
    <p className="text-slate-300 text-sm leading-relaxed mb-5">"{t.content}"</p>
    <div className="flex items-center gap-3">
      <Avatar src={t.avatar?.url} name={t.name} />
      <div>
        <div className="font-semibold text-sm">{t.name}</div>
        {t.role && <div className="text-slate-400 text-xs">{t.role}</div>}
      </div>
    </div>
  </motion.div>
)

export default TestimonialCard
