import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiArrowRight, FiChevronDown } from 'react-icons/fi'
import SectionWrapper from '../components/SectionWrapper'
import AnimatedCounter from '../components/AnimatedCounter'
import Button from '../components/Button'
import TestimonialCard from '../components/TestimonialCard'
import QueryState from '../components/ui/QueryState'
import ProjectImage from '../components/ui/ProjectImage'
import { CardGridSkeleton, ListSkeleton } from '../components/ui/Skeleton'
import { useServices, useProjects, useTestimonials, useFaqs } from '../hooks/useContent'
import { getServiceIcon } from '../lib/icons'
import { useSettings } from '../hooks/useSettings'

const whyUs = [
  { icon: '🏆', title: 'Expert Team', desc: 'Senior engineers and designers with 5–15 years of experience across diverse industries.' },
  { icon: '⚡', title: 'On-Time Delivery', desc: 'We respect your deadlines. Our agile process keeps projects on track with full transparency.' },
  { icon: '📈', title: 'Scalable Solutions', desc: 'Built for growth. Every product we deliver is architected to handle your future success.' },
  { icon: '🛡️', title: 'Ongoing Support', desc: "We don't disappear after launch. Our support plans keep your software secure and up-to-date." },
]

const process = [
  { step: '01', title: 'Discover', desc: 'Deep-dive into your goals, challenges, and audience to define the perfect solution.' },
  { step: '02', title: 'Design', desc: 'Beautiful wireframes and pixel-perfect UI mockups that align with your brand.' },
  { step: '03', title: 'Develop', desc: "Agile development sprints with weekly demos so you're always in the loop." },
  { step: '04', title: 'Deploy', desc: 'Thorough testing, seamless deployment, and full handoff with documentation.' },
]

const Home = () => {
  const [openFaq, setOpenFaq] = useState(null)
  // All four requests start in parallel as soon as Home mounts
  const servicesQuery = useServices()
  const featuredQuery = useProjects({ featured: true })
  const testimonialsQuery = useTestimonials()
  const faqsQuery = useFaqs()
  const { settings } = useSettings()
  const { hero, stats } = settings

  // Hide whole sections (heading included) when the admin has nothing published for them
  const isEmpty = (q) => q.isSuccess && q.data.length === 0

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-950">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 text-center max-w-5xl mx-auto px-4 pt-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            {hero.badge && (
              <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600/20 border border-indigo-600/30 text-indigo-400 text-sm font-medium mb-6">
                ✦ {hero.badge}
              </span>
            )}
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
              {hero.title}
              {hero.highlight && (
                <>
                  <br />
                  <span className="text-gradient">{hero.highlight}</span>
                </>
              )}
            </h1>
            {hero.subtitle && <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">{hero.subtitle}</p>}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button to="/contact" size="lg">Get Started <FiArrowRight className="ml-2" /></Button>
              <Button to="/projects" variant="secondary" size="lg">View Projects</Button>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
          <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
            <FiChevronDown size={28} className="text-slate-500" />
          </motion.div>
        </div>
      </section>

      {/* Stats (Admin → Site Settings; hidden if none) */}
      {stats.length > 0 && (
      <section className="py-16 bg-slate-900/50 border-y border-slate-800">
        <div className={`max-w-7xl mx-auto px-4 grid grid-cols-2 ${{ 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3' }[stats.length] || 'md:grid-cols-4'} gap-8 text-center`}>
          {stats.map(({ value, suffix, label }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="text-4xl font-extrabold text-gradient"><AnimatedCounter end={value} suffix={suffix} /></div>
              <div className="text-slate-400 text-sm mt-1">{label}</div>
            </motion.div>
          ))}
        </div>
      </section>
      )}

      {/* Services */}
      <SectionWrapper id="services">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold mb-4">What We Build</h2>
          <p className="text-slate-400 max-w-xl mx-auto">End-to-end software services to help your business grow and scale with confidence.</p>
        </div>
        <QueryState query={servicesQuery} skeleton={<CardGridSkeleton count={6} />} empty="Services coming soon.">
          {(services) => (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc, i) => {
            const Icon = getServiceIcon(svc.icon)
            return (
              <motion.div
                key={svc._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${svc.color} flex items-center justify-center mb-4`}>
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{svc.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{svc.description}</p>
              </motion.div>
            )
          })}
        </div>
          )}
        </QueryState>
        <div className="text-center mt-10">
          <Button to="/services" variant="outline">Explore All Services <FiArrowRight className="ml-2" /></Button>
        </div>
      </SectionWrapper>

      {/* Why Choose Us */}
      <section className="py-20 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Why Choose ScaleCraft?</h2>
            <p className="text-slate-400 max-w-xl mx-auto">We're not just developers — we're your growth partners.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyUs.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-glass rounded-2xl p-6 text-center"
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <SectionWrapper>
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold mb-4">Our Process</h2>
          <p className="text-slate-400 max-w-xl mx-auto">A proven 4-step approach that delivers results every time.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {process.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative"
            >
              <div className="text-6xl font-extrabold text-indigo-600/20 mb-3">{item.step}</div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              {i < process.length - 1 && (
                <div className="hidden lg:block absolute top-8 right-0 w-8 text-slate-600">→</div>
              )}
            </motion.div>
          ))}
        </div>
      </SectionWrapper>

      {/* Featured Projects (only projects marked isFeatured in admin) */}
      {!isEmpty(featuredQuery) && (
      <section className="py-20 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Featured Projects</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Real solutions built for real businesses.</p>
          </motion.div>
          <QueryState query={featuredQuery} skeleton={<CardGridSkeleton count={3} withImage />}>
            {(projects) => (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.slice(0, 6).map((project, i) => ( // up to 6 featured, in admin order
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden group"
              >
                <div className="relative h-48 overflow-hidden">
                  <ProjectImage src={project.image?.url} alt={project.title} className="group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
                  <span className="absolute top-3 right-3 px-2 py-1 bg-indigo-600/80 text-xs text-white rounded-full">{project.category}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-2">{project.title}</h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">{project.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {project.tech.map(t => (
                      <span key={t} className="px-2 py-0.5 bg-slate-700 text-slate-300 text-xs rounded">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
            )}
          </QueryState>
          <div className="text-center mt-10">
            <Button to="/projects" variant="outline">View All Projects <FiArrowRight className="ml-2" /></Button>
          </div>
        </div>
      </section>
      )}

      {/* Testimonials */}
      {!isEmpty(testimonialsQuery) && (
      <SectionWrapper>
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold mb-4">What Our Clients Say</h2>
          <p className="text-slate-400 max-w-xl mx-auto">Don't just take our word for it.</p>
        </div>
        <QueryState query={testimonialsQuery} skeleton={<CardGridSkeleton count={2} cols={2} />}>
          {(testimonials) => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((t, i) => (
                <TestimonialCard key={t._id} testimonial={t} index={i} />
              ))}
            </div>
          )}
        </QueryState>
      </SectionWrapper>
      )}

      {/* FAQ */}
      {!isEmpty(faqsQuery) && (
      <section className="py-20 bg-slate-900/30">
        <div className="max-w-3xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          </motion.div>
          <QueryState query={faqsQuery} skeleton={<ListSkeleton count={6} />}>
            {(faqs) => (
          <div className="space-y-3">
            {faqs.map((faq) => (
              <motion.div
                key={faq._id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden"
              >
                <button
                  aria-expanded={openFaq === faq._id}
                  className="w-full flex items-center justify-between p-5 text-left"
                  onClick={() => setOpenFaq(openFaq === faq._id ? null : faq._id)}
                >
                  <span className="font-medium">{faq.question}</span>
                  <motion.div animate={{ rotate: openFaq === faq._id ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <FiChevronDown className="text-slate-400 flex-shrink-0" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === faq._id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="px-5 pb-5 text-slate-400 text-sm leading-relaxed">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
            )}
          </QueryState>
        </div>
      </section>
      )}

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Ready to Scale Your Business?</h2>
            <p className="text-slate-400 text-lg mb-10">Let's build something amazing together. Get a free consultation today.</p>
            <Button to="/contact" size="lg">Get Free Consultation <FiArrowRight className="ml-2" /></Button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default Home
