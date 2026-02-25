import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiExternalLink, FiArrowRight } from 'react-icons/fi'
import SectionWrapper from '../components/SectionWrapper'
import Button from '../components/Button'
import { projects, categories } from '../data/projects'

const Projects = () => {
  const [active, setActive] = useState('All')
  const filtered = active === 'All' ? projects : projects.filter(p => p.category === active)

  return (
    <div className="pt-20">
      <section className="py-24 bg-slate-900/30 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600/20 border border-indigo-600/30 text-indigo-400 text-sm font-medium mb-6">Our Work</span>
            <h1 className="text-5xl font-extrabold mb-6">Projects We're Proud Of</h1>
            <p className="text-slate-400 text-xl">Real solutions built for real businesses across diverse industries.</p>
          </motion.div>
        </div>
      </section>

      <SectionWrapper>
        {/* Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map(cat => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActive(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${active === cat ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}
            >
              {cat}
            </motion.button>
          ))}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filtered.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -8 }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden group"
              >
                <div className="relative h-52 overflow-hidden">
                  <img src={project.image} alt={project.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-70" />
                  <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                    <span className="px-2 py-1 bg-indigo-600/80 backdrop-blur-sm text-xs text-white rounded-full">{project.category}</span>
                    <a href={project.link} className="w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <FiExternalLink size={14} />
                    </a>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-2">{project.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-3">{project.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map(t => (
                      <span key={t} className="px-2.5 py-0.5 bg-slate-700/80 text-slate-300 text-xs rounded-full border border-slate-600/50">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </SectionWrapper>

      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl font-extrabold mb-6">Have a Project in Mind?</h2>
            <p className="text-slate-400 text-lg mb-10">Let's talk about what we can build together.</p>
            <Button to="/contact" size="lg">Start a Project <FiArrowRight className="ml-2" /></Button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default Projects
