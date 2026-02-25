import { motion } from 'framer-motion'
import { FiStar, FiArrowRight } from 'react-icons/fi'
import SectionWrapper from '../components/SectionWrapper'
import Button from '../components/Button'
import { clients, caseStudies } from '../data/clients'
import { testimonials } from '../data/testimonials'

const Clients = () => (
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {clients.map((client, i) => (
          <motion.div
            key={client.id}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.05 }}
            className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center aspect-video"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg mb-2">
              {client.logo}
            </div>
            <span className="text-slate-300 text-sm font-medium">{client.name}</span>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>

    {/* Testimonials */}
    <section className="py-20 bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <h2 className="text-4xl font-bold mb-4">What Clients Say</h2>
          <p className="text-slate-400">Real feedback from real clients</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-glass rounded-2xl p-6">
              <div className="flex gap-1 mb-4">{[...Array(t.rating)].map((_, i) => <FiStar key={i} className="text-yellow-400 fill-yellow-400" size={16} />)}</div>
              <p className="text-slate-300 text-sm leading-relaxed mb-5">"{t.content}"</p>
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                <div><div className="font-semibold text-sm">{t.name}</div><div className="text-slate-400 text-xs">{t.role}</div></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Case Studies */}
    <SectionWrapper>
      <div className="text-center mb-14">
        <h2 className="text-4xl font-bold mb-4">Case Studies</h2>
        <p className="text-slate-400">How we've helped businesses achieve real results</p>
      </div>
      <div className="space-y-8">
        {caseStudies.map((cs, i) => (
          <motion.div key={cs.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-bold text-gradient">{cs.client}</span>
              <span className="px-3 py-1 bg-indigo-600/20 text-indigo-400 text-xs rounded-full">{cs.industry}</span>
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

export default Clients
