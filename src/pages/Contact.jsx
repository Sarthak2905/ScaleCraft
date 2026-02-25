import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiMail, FiPhone, FiMapPin, FiSend, FiCheckCircle } from 'react-icons/fi'
import SectionWrapper from '../components/SectionWrapper'

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', business: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    setLoading(false)
    setSubmitted(true)
  }

  return (
    <div className="pt-20">
      <section className="py-24 bg-slate-900/30 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600/20 border border-indigo-600/30 text-indigo-400 text-sm font-medium mb-6">Contact Us</span>
            <h1 className="text-5xl font-extrabold mb-6">Let's Build Something Together</h1>
            <p className="text-slate-400 text-xl">Have a project in mind? We'd love to hear about it. Reach out and let's talk.</p>
          </motion.div>
        </div>
      </section>

      <SectionWrapper>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Form */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            {submitted ? (
              <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                <FiCheckCircle size={64} className="text-green-400 mb-6" />
                <h3 className="text-2xl font-bold mb-3">Message Sent!</h3>
                <p className="text-slate-400">Thanks for reaching out. We'll get back to you within 24 hours.</p>
                <button onClick={() => setSubmitted(false)} className="mt-6 text-indigo-400 hover:text-indigo-300 text-sm underline">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8 space-y-5">
                <h2 className="text-2xl font-bold mb-6">Send Us a Message</h2>
                {[
                  { name: 'name', label: 'Full Name', type: 'text', placeholder: 'John Smith' },
                  { name: 'email', label: 'Email Address', type: 'email', placeholder: 'john@company.com' },
                ].map(({ name, label, type, placeholder }) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
                    <input
                      type={type}
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      required
                      placeholder={placeholder}
                      className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Business Type</label>
                  <select
                    name="business"
                    value={form.business}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  >
                    <option value="">Select business type</option>
                    {['Startup', 'Small Business', 'Medium Business', 'Enterprise', 'Non-profit', 'Personal Project'].map(o => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    placeholder="Tell us about your project..."
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                  />
                </div>
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-purple-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 disabled:opacity-70"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <><FiSend size={16} /> Send Message</>
                  )}
                </motion.button>
              </form>
            )}
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>
              <div className="space-y-4">
                {[
                  { icon: FiMail, label: 'Email', val: 'hello@scalecraft.dev' },
                  { icon: FiPhone, label: 'Phone', val: '+1 (555) 000-0000' },
                  { icon: FiMapPin, label: 'Location', val: 'San Francisco, CA, USA' },
                ].map(({ icon: Icon, label, val }) => (
                  <div key={label} className="flex items-center gap-4 bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
                      <Icon size={18} className="text-indigo-400" />
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs">{label}</div>
                      <div className="font-medium text-sm">{val}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Map placeholder */}
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden h-64 flex items-center justify-center">
              <div className="text-center">
                <FiMapPin size={32} className="text-indigo-400 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">San Francisco, CA, USA</p>
                <p className="text-slate-500 text-xs mt-1">Google Maps integration available</p>
              </div>
            </div>

            <div className="bg-glass rounded-2xl p-6">
              <h3 className="font-bold mb-3">Response Time</h3>
              <div className="space-y-2 text-sm text-slate-400">
                <div className="flex justify-between"><span>Email inquiries</span><span className="text-green-400">Within 24 hours</span></div>
                <div className="flex justify-between"><span>Project estimates</span><span className="text-green-400">2–3 business days</span></div>
                <div className="flex justify-between"><span>Support requests</span><span className="text-green-400">Same day</span></div>
              </div>
            </div>
          </motion.div>
        </div>
      </SectionWrapper>
    </div>
  )
}

export default Contact
