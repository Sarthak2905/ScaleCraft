import { motion } from 'framer-motion'
import { FiCheck, FiArrowRight } from 'react-icons/fi'
import SectionWrapper from '../components/SectionWrapper'
import Button from '../components/Button'
import QueryState from '../components/ui/QueryState'
import { ListSkeleton } from '../components/ui/Skeleton'
import { useServices } from '../hooks/useContent'
import { getServiceIcon } from '../lib/icons'

const Services = () => {
  const servicesQuery = useServices()

  return (
  <div className="pt-20">
    <section className="py-24 bg-slate-900/30 text-center">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600/20 border border-indigo-600/30 text-indigo-400 text-sm font-medium mb-6">Our Services</span>
          <h1 className="text-5xl font-extrabold mb-6">Everything You Need to Grow</h1>
          <p className="text-slate-400 text-xl leading-relaxed">From initial concept to ongoing support — we cover the full software lifecycle.</p>
        </motion.div>
      </div>
    </section>

    <SectionWrapper>
      <QueryState query={servicesQuery} skeleton={<ListSkeleton count={3} rowClass="h-64" />} empty="Services coming soon.">
        {(services) => (
      <div className="space-y-16">
        {services.map((svc, i) => {
          const Icon = getServiceIcon(svc.icon)
          return (
            <motion.div
              key={svc._id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}
            >
              <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${svc.color} flex items-center justify-center mb-6`}>
                  <Icon size={28} className="text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-4">{svc.title}</h2>
                <p className="text-slate-400 text-lg leading-relaxed mb-6">{svc.description}</p>
                <Button to="/contact" variant="outline">Get a Quote <FiArrowRight className="ml-2" /></Button>
              </div>
              {svc.features?.length > 0 && (
              <div className={i % 2 === 1 ? 'lg:order-1' : ''}>
                <div className="bg-glass rounded-2xl p-8">
                  <h3 className="font-semibold mb-5 text-slate-300">What's Included</h3>
                  <ul className="space-y-3">
                    {svc.features.map(f => (
                      <li key={f} className="flex items-center gap-3 text-slate-300 text-sm">
                        <span className="w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-600/40 flex items-center justify-center flex-shrink-0">
                          <FiCheck size={11} className="text-indigo-400" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              )}
            </motion.div>
          )
        })}
      </div>
        )}
      </QueryState>
    </SectionWrapper>

    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-4xl font-extrabold mb-6">Not Sure Which Service You Need?</h2>
          <p className="text-slate-400 text-lg mb-10">Book a free 30-minute consultation and we'll help you figure out the best path forward.</p>
          <Button to="/contact" size="lg">Book Free Consultation <FiArrowRight className="ml-2" /></Button>
        </motion.div>
      </div>
    </section>
  </div>
  )
}

export default Services
