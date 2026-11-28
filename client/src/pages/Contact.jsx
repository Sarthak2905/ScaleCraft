import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { FiMail, FiPhone, FiMapPin, FiSend, FiCheckCircle, FiAlertCircle, FiMessageCircle, FiClock } from 'react-icons/fi'
import SectionWrapper from '../components/SectionWrapper'
import { contactSchema, BUSINESS_TYPES, MESSAGE_MAX } from '../lib/validation'
import { submitInquiry } from '../api/inquiry.api'
import { useServices } from '../hooks/useContent'
import { getErrorMessage } from '../lib/api'
import { useSettings, whatsappLink, telLink } from '../hooks/useSettings'

const defaultValues = { name: '', email: '', phone: '', businessType: '', service: '', message: '', website: '' }

const inputClass = (hasError) =>
  `w-full bg-slate-700/50 border rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
    hasError ? 'border-red-500/70 focus:ring-red-500' : 'border-slate-600 focus:ring-indigo-500'
  }`

// Label + input slot + error message, wired up for screen readers
const Field = ({ id, label, optional, error, children }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-2">
      {label} {optional && <span className="text-slate-500 font-normal">(optional)</span>}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-400">
        {error.message}
      </p>
    )}
  </div>
)

const Contact = () => {
  const [submittedName, setSubmittedName] = useState(null)
  const startedAt = useRef(Date.now()) // bot check: humans take more than 3 seconds
  const { data: services = [] } = useServices()
  const { settings } = useSettings()
  const { contact } = settings
  // Only rows that have a value; each is a real link (tap to email/call/WhatsApp on phones)
  const contactRows = [
    contact.email && { icon: FiMail, label: 'Email', val: contact.email, href: `mailto:${contact.email}` },
    contact.phone && { icon: FiPhone, label: 'Phone', val: contact.phone, href: telLink(contact.phone) },
    contact.whatsapp && { icon: FiMessageCircle, label: 'WhatsApp', val: 'Chat with us', href: whatsappLink(contact.whatsapp, `Hi ${settings.siteName}, I'd like to discuss a project.`), external: true },
    contact.address && { icon: FiMapPin, label: 'Location', val: contact.address },
    contact.hours && { icon: FiClock, label: 'Working hours', val: contact.hours },
  ].filter(Boolean)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(contactSchema), defaultValues, mode: 'onTouched' })

  const mutation = useMutation({
    mutationFn: submitInquiry,
    onSuccess: (_data, variables) => {
      setSubmittedName(variables.name.split(' ')[0])
      reset(defaultValues)
    },
    onError: (error) => {
      // Server-side validation errors → show them under the matching fields
      const details = error.response?.data?.details
      if (details) {
        Object.entries(details).forEach(([field, message]) => setError(field, { message }))
      }
    },
  })

  const onSubmit = (values) => mutation.mutate({ ...values, startedAt: startedAt.current })

  const messageLength = watch('message')?.length || 0
  const aria = (name) => ({ 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-error` : undefined })
  // A 400 with field details is shown inline; anything else (429, 500, offline) gets a banner
  const bannerError = mutation.isError && !mutation.error.response?.data?.details ? getErrorMessage(mutation.error) : null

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
            {submittedName ? (
              <div className="flex flex-col items-center justify-center h-full py-20 text-center bg-slate-800/50 border border-slate-700/50 rounded-2xl px-6">
                <FiCheckCircle size={64} className="text-green-400 mb-6" />
                <h3 className="text-2xl font-bold mb-3">Thanks, {submittedName}!</h3>
                <p className="text-slate-400">We've received your message and will get back to you within 24 hours.</p>
                <button
                  onClick={() => {
                    setSubmittedName(null)
                    mutation.reset()
                    startedAt.current = Date.now()
                  }}
                  className="mt-6 text-indigo-400 hover:text-indigo-300 text-sm underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 sm:p-8 space-y-5">
                <h2 className="text-2xl font-bold mb-6">Send Us a Message</h2>

                {bannerError && (
                  <div role="alert" className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                    <FiAlertCircle className="mt-0.5 flex-shrink-0" />
                    <span>{bannerError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field id="name" label="Full Name" error={errors.name}>
                    <input id="name" type="text" autoComplete="name" placeholder="Rahul Sharma" className={inputClass(errors.name)} {...aria('name')} {...register('name')} />
                  </Field>
                  <Field id="email" label="Email Address" error={errors.email}>
                    <input id="email" type="email" autoComplete="email" placeholder="rahul@company.com" className={inputClass(errors.email)} {...aria('email')} {...register('email')} />
                  </Field>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field id="phone" label="Phone" optional error={errors.phone}>
                    <input id="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" className={inputClass(errors.phone)} {...aria('phone')} {...register('phone')} />
                  </Field>
                  <Field id="businessType" label="Business Type" error={errors.businessType}>
                    <select id="businessType" className={inputClass(errors.businessType)} {...aria('businessType')} {...register('businessType')}>
                      <option value="">Select business type</option>
                      {BUSINESS_TYPES.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field id="service" label="Service you're interested in" optional error={errors.service}>
                  <select id="service" className={inputClass(errors.service)} {...register('service')}>
                    <option value="">Not sure yet</option>
                    {services.map((s) => (
                      <option key={s._id} value={s.title}>{s.title}</option>
                    ))}
                  </select>
                </Field>

                <Field id="message" label="Message" error={errors.message}>
                  <textarea
                    id="message"
                    rows={5}
                    maxLength={MESSAGE_MAX}
                    placeholder="Tell us about your project, goals and timeline..."
                    className={`${inputClass(errors.message)} resize-none`}
                    {...aria('message')}
                    {...register('message')}
                  />
                  <div className="text-right text-xs text-slate-500 mt-1">{messageLength}/{MESSAGE_MAX}</div>
                </Field>

                {/* Honeypot: invisible to humans (and skipped by keyboard/screen readers). Bots fill it in. */}
                <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                  <label htmlFor="website">Website</label>
                  <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                </div>

                <motion.button
                  type="submit"
                  disabled={mutation.isPending}
                  whileHover={{ scale: mutation.isPending ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-purple-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {mutation.isPending ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      <FiSend size={16} /> Send Message
                    </>
                  )}
                </motion.button>
              </form>
            )}
          </motion.div>

          {/* Info (Admin → Site Settings) */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>
              <div className="space-y-4">
                {contactRows.map(({ icon: Icon, label, val, href, external }) => {
                  const Row = href ? 'a' : 'div'
                  return (
                    <Row
                      key={label}
                      {...(href && { href })}
                      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                      className={`flex items-center gap-4 bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 ${href ? 'hover:border-indigo-500/50 transition-colors' : ''}`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
                        <Icon size={18} className="text-indigo-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-slate-400 text-xs">{label}</div>
                        <div className="font-medium text-sm break-words whitespace-pre-line">{val}</div>
                      </div>
                    </Row>
                  )
                })}
              </div>
            </div>

            {/* Google Map (only Google embed URLs are accepted by the server) */}
            {contact.mapEmbedUrl ? (
              <div className="rounded-2xl overflow-hidden border border-slate-700/50 h-64">
                <iframe
                  src={contact.mapEmbedUrl}
                  title={`Map: ${contact.address || settings.siteName}`}
                  className="w-full h-full border-0 grayscale-[30%] invert-[90%] hue-rotate-180"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            ) : contact.address ? (
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl h-48 flex items-center justify-center px-6">
                <div className="text-center">
                  <FiMapPin size={32} className="text-indigo-400 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm whitespace-pre-line">{contact.address}</p>
                </div>
              </div>
            ) : null}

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
