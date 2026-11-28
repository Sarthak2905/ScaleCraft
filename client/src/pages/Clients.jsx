import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'
import SectionWrapper from '../components/SectionWrapper'
import Button from '../components/Button'
import TestimonialCard from '../components/TestimonialCard'
import QueryState from '../components/ui/QueryState'
import { CardGridSkeleton, ListSkeleton } from '../components/ui/Skeleton'
import { useClients, useCaseStudies, useTestimonials } from '../hooks/useContent'
import { optimizedImage } from '../lib/image'

const Clients = () => {
  const clientsQuery = useClients()
  const testimonialsQuery = useTestimonials() // already cached if you visited Home first
  const caseStudiesQuery = useCaseStudies()

  return (
  <div className="pt-20">
    <section className="py-24 bg-slate-900/30 text-center">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600/20 border border-indigo-600/30 text-indigo-400 text-sm font-medium mb-6">Our Clients</span>
          <h1 className="text-5xl font-extrabold mb-6">Businesses That Trust Us</h1>
          <p className="text-slate-400 text-xl">We're proud to partner with forward-thinking companies of all sizes.</p>
        </motion.div>
      </div>
    </section>

    {/* Client Logos */}
    <SectionWrapper>
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold mb-4">Our Clients</h2>
        <p className="text-slate-400">Trusted by growing businesses across industries</p>
      </div>
      <QueryState query={clientsQuery} skeleton={<CardGridSkeleton count={8} cols={4} />} empty="Client list coming soon.">
        {(clients) => (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {clients.map((client, i) => (
          <motion.div
            key={client._id}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.05 }}
            className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center aspect-video"
          >
            {client.logo?.url ? (
              <img src={optimizedImage(client.logo.url, 240)} alt={client.name} loading="lazy" className="h-12 max-w-[80%] object-contain mb-2" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg mb-2">
                {client.initials}
              </div>
            )}
            <span className="text-slate-300 text-sm font-medium">{client.name}</span>
          </motion.div>
        ))}
      </div>
        )}
      </QueryState>
    </SectionWrapper>

    {/* Testimonials */}
    <section className="py-20 bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <h2 className="text-4xl font-bold mb-4">What Clients Say</h2>
          <p className="text-slate-400">Real feedback from real clients</p>
        </motion.div>
        <QueryState query={testimonialsQuery} skeleton={<CardGridSkeleton count={2} cols={2} />} empty="Testimonials coming soon.">
          {(testimonials) => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((t, i) => (
                <TestimonialCard key={t._id} testimonial={t} index={i} />
              ))}
            </div>
          )}
        </QueryState>
      </div>
    </section>

    {/* Case Studies */}
    <SectionWrapper>
      <div className="text-center mb-14">
        <h2 className="text-4xl font-bold mb-4">Case Studies</h2>
        <p className="text-slate-400">How we've helped businesses achieve real results</p>
      </div>
      <QueryState query={caseStudiesQuery} skeleton={<ListSkeleton count={2} rowClass="h-56" />} empty="Case studies coming soon.">
        {(caseStudies) => (
      <div className="space-y-8">
        {caseStudies.map((cs, i) => (
          <motion.div key={cs._id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-bold text-gradient">{cs.client}</span>
              {cs.industry && <span className="px-3 py-1 bg-indigo-600/20 text-indigo-400 text-xs rounded-full">{cs.industry}</span>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { label: '🔴 Challenge', text: cs.challenge },
                { label: '🔵 Solution', text: cs.solution },
                { label: '🟢 Result', text: cs.result },
              ].map(({ label, text }) => (
                <div key={label}>
                  <div className="text-sm font-semibold text-slate-300 mb-2">{label}</div>
                  <p className="text-slate-400 text-sm leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
        )}
      </QueryState>
    </SectionWrapper>

    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-4xl font-extrabold mb-6">Become Our Next Success Story</h2>
          <p className="text-slate-400 text-lg mb-10">Join the growing list of businesses we've helped scale.</p>
          <Button to="/contact" size="lg">Get Started Today <FiArrowRight className="ml-2" /></Button>
        </motion.div>
      </div>
    </section>
  </div>
  )
}

export default Clients
