import { motion } from 'framer-motion'
import SectionWrapper from '../components/SectionWrapper'
import Button from '../components/Button'
import QueryState from '../components/ui/QueryState'
import Avatar from '../components/ui/Avatar'
import { CardGridSkeleton } from '../components/ui/Skeleton'
import { useTeam } from '../hooks/useContent'
import { useSettings } from '../hooks/useSettings'
import { FiLinkedin, FiTwitter, FiArrowRight } from 'react-icons/fi'

const values = [
  { emoji: '🎯', title: 'Excellence', desc: 'We hold ourselves to the highest standards in every line of code and every pixel of design.' },
  { emoji: '🤝', title: 'Partnership', desc: "Your success is our success. We're invested in your growth long after launch." },
  { emoji: '🔍', title: 'Transparency', desc: "No black boxes. You always know what we're building, why, and when." },
  { emoji: '🚀', title: 'Innovation', desc: "We stay at the cutting edge so you don't have to — bringing the best tech to your product." },
]

const About = () => {
  const teamQuery = useTeam()
  const { settings } = useSettings()
  // Story is plain text; a blank line starts a new paragraph
  const paragraphs = settings.about.story.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)

  return (
  <div className="pt-20">
    {/* Hero */}
    <section className="py-24 bg-slate-900/30 text-center">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600/20 border border-indigo-600/30 text-indigo-400 text-sm font-medium mb-6">About Us</span>
          <h1 className="text-5xl font-extrabold mb-6">We're ScaleCraft Software</h1>
          <p className="text-slate-400 text-xl leading-relaxed">A team of passionate engineers, designers, and strategists dedicated to helping small and growing businesses harness the power of technology.</p>
        </motion.div>
      </div>
    </section>

    {/* Story */}
    <SectionWrapper>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl font-bold mb-6">Our Story</h2>
          <div className="space-y-4 text-slate-400 leading-relaxed">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
          {settings.stats.map(({ value, suffix, label }) => (
            <div key={label} className="bg-glass rounded-2xl p-6 text-center">
              <div className="text-3xl font-extrabold text-gradient">{value}{suffix}</div>
              <div className="text-slate-400 text-sm mt-1">{label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </SectionWrapper>

    {/* Mission & Vision */}
    <section className="py-20 bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
        {[
          { title: '🎯 Our Mission', text: 'To empower small and growing businesses with world-class software solutions that are accessible, scalable, and genuinely impactful — helping them compete and win in the digital age.' },
          { title: "🌟 Our Vision", text: "A world where every ambitious business, regardless of size, has access to the technology they need to realize their full potential. We're building the agency we wish existed when we were small." },
        ].map(({ title, text }) => (
          <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-glass rounded-2xl p-8">
            <h3 className="text-2xl font-bold mb-4">{title}</h3>
            <p className="text-slate-400 leading-relaxed">{text}</p>
          </motion.div>
        ))}
      </div>
    </section>

    {/* Founder Message */}
    <SectionWrapper>
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-10">A Message from Our Founder</h2>
        <div className="bg-glass rounded-2xl p-8 relative">
          <div className="text-6xl text-indigo-600/40 font-serif absolute top-6 left-8">"</div>
          <blockquote className="text-slate-300 text-lg leading-relaxed italic mt-4 relative z-10">
            When I started ScaleCraft, I'd seen too many great business ideas fail not because they weren't viable, but because the owners couldn't get the right technology built at the right time. We exist to change that. Every project we take on, we ask: does this genuinely help their business grow? If the answer is yes, we give it everything we've got.
          </blockquote>
          <div className="flex items-center justify-center gap-4 mt-8">
            <img src="https://randomuser.me/api/portraits/men/1.jpg" alt="Arjun Mehta" className="w-14 h-14 rounded-full object-cover" />
            <div className="text-left">
              <div className="font-semibold">Arjun Mehta</div>
              <div className="text-slate-400 text-sm">Founder & CEO, ScaleCraft Software</div>
            </div>
          </div>
        </div>
      </motion.div>
    </SectionWrapper>

    {/* Values */}
    <section className="py-20 bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <h2 className="text-4xl font-bold mb-4">Our Values</h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => (
            <motion.div key={v.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 text-center">
              <div className="text-4xl mb-4">{v.emoji}</div>
              <h3 className="font-bold text-lg mb-2">{v.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{v.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Team */}
    <SectionWrapper>
      <div className="text-center mb-14">
        <h2 className="text-4xl font-bold mb-4">Meet the Team</h2>
        <p className="text-slate-400 max-w-xl mx-auto">The people behind every line of code and every pixel of design.</p>
      </div>
      <QueryState query={teamQuery} skeleton={<CardGridSkeleton count={6} />} empty="Team profiles coming soon.">
        {(team) => (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member, i) => (
          <motion.div key={member._id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -6 }} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 text-center">
            <Avatar src={member.avatar?.url} name={member.name} width={240} className="w-20 h-20 text-xl mx-auto mb-4 ring-4 ring-indigo-600/30" />
            <h3 className="font-bold text-lg">{member.name}</h3>
            <p className="text-indigo-400 text-sm mb-3">{member.role}</p>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">{member.bio}</p>
            {/* Only show social icons that actually have a link */}
            <div className="flex justify-center gap-3">
              {member.linkedin && <a href={member.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on LinkedIn`} className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-indigo-600 transition-all"><FiLinkedin size={14} /></a>}
              {member.twitter && <a href={member.twitter} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on Twitter`} className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-indigo-600 transition-all"><FiTwitter size={14} /></a>}
            </div>
          </motion.div>
        ))}
      </div>
        )}
      </QueryState>
    </SectionWrapper>

    {/* CTA */}
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-4xl font-extrabold mb-6">Want to Work With Us?</h2>
          <p className="text-slate-400 text-lg mb-10">Let's have a conversation about your goals and how we can help.</p>
          <Button to="/contact" size="lg">Get in Touch <FiArrowRight className="ml-2" /></Button>
        </motion.div>
      </div>
    </section>
  </div>
  )
}

export default About
