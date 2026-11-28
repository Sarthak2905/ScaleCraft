// Admin → Site Settings. One big form (react-hook-form) saved with PUT /api/settings.
// The sticky bar appears only when something changed (isDirty).
import { useEffect, useRef } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FiPlus, FiTrash2, FiArrowUp, FiArrowDown, FiAlertCircle, FiExternalLink } from 'react-icons/fi'
import PageHeader from '../../components/admin/PageHeader'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/QueryState'
import { inputCls } from '../../components/admin/fields/styles'
import { useSettings, useSaveSettings } from '../../hooks/useSettings'
import { getErrorMessage } from '../../lib/api'
import { SOCIALS } from '../../lib/socials'
import { formatDateTime } from '../../lib/format'

// ---- Validation (mirrors server/src/validators/settings.validators.js) ----
const t = (max) => z.string().trim().max(max, `Max ${max} characters`)
const req = (max, label) => z.string().trim().min(1, `${label} is required`).max(max, `Max ${max} characters`)
const https = z.string().trim().refine((v) => v === '' || /^https:\/\/\S+$/i.test(v), 'Must start with https://')

const schema = z.object({
  siteName: req(40, 'Site name'),
  tagline: t(300),
  contact: z.object({
    email: z.string().trim().refine((v) => v === '' || /^\S+@\S+\.\S+$/.test(v), 'Enter a valid email'),
    phone: t(30),
    whatsapp: z.string().trim().refine((v) => v === '' || /^\d{10,15}$/.test(v), 'Digits only, with country code, e.g. 919876543210'),
    address: t(200),
    mapEmbedUrl: z.string().trim().refine((v) => v === '' || /^https:\/\/www\.google\.com\/maps\/embed\?\S+$/.test(v), 'Must be a Google Maps embed link (see the help text)'),
    hours: t(80),
  }),
  social: z.object(Object.fromEntries(SOCIALS.map((s) => [s.key, https]))),
  hero: z.object({ badge: t(80), title: req(80, 'Headline'), highlight: t(80), subtitle: t(300) }),
  stats: z
    .array(
      z.object({
        value: z.number({ error: 'Enter a number' }).int('Whole number').min(0, 'Must be 0 or more'),
        suffix: t(4),
        label: req(40, 'Label'),
      })
    )
    .max(4),
  about: z.object({ story: t(3000) }),
  seo: z.object({ title: t(70), description: t(170) }),
})

// Strip server-only fields so the form only holds what it edits
const toForm = (s) => ({
  siteName: s.siteName,
  tagline: s.tagline,
  contact: { ...s.contact },
  social: Object.fromEntries(SOCIALS.map(({ key }) => [key, s.social?.[key] || ''])),
  hero: { ...s.hero },
  stats: s.stats.map(({ value, suffix, label }) => ({ value, suffix, label })),
  about: { story: s.about?.story || '' },
  seo: { ...s.seo },
})

const get = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj)

// ---------- small layout pieces ----------
const Section = ({ title, description, children }) => (
  <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 sm:p-6">
    <h2 className="font-semibold">{title}</h2>
    {description && <p className="text-xs text-slate-500 mt-1 mb-5">{description}</p>}
    <div className={`space-y-4 ${description ? '' : 'mt-5'}`}>{children}</div>
  </section>
)

const Field = ({ form, name, label, help, placeholder, max, textarea, rows = 3, type = 'text' }) => {
  const { register, watch, formState: { errors } } = form
  const error = get(errors, name)
  const len = max ? (watch(name) || '').length : 0
  const id = `s-${name.replace(/\./g, '-')}`
  const Tag = textarea ? 'textarea' : 'input'
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-slate-300">{label}</label>
        {max && <span className={`text-xs tabular-nums ${len > max ? 'text-red-400' : 'text-slate-500'}`}>{len}/{max}</span>}
      </div>
      <Tag id={id} type={textarea ? undefined : type} rows={textarea ? rows : undefined} placeholder={placeholder} aria-invalid={!!error} className={`${inputCls(error)} ${textarea ? 'resize-y' : ''}`} {...register(name)} />
      {error ? <p role="alert" className="mt-1.5 text-xs text-red-400">{error.message}</p> : help && <p className="mt-1.5 text-xs text-slate-500">{help}</p>}
    </div>
  )
}

// ---------- page ----------
const Settings = () => {
  const { data, isPending, isError, error, refetch } = useSettings()
  const save = useSaveSettings()

  const form = useForm({ resolver: zodResolver(schema) })
  const { control, register, handleSubmit, reset, setError, formState: { isDirty, errors } } = form

  // Fill the form when settings load, and again after each save (updatedAt changes).
  // A background refetch with the same updatedAt does NOT wipe what you're typing.
  const loadedVersion = useRef(null)
  useEffect(() => {
    if (data && loadedVersion.current !== data.updatedAt) {
      loadedVersion.current = data.updatedAt
      reset(toForm(data))
    }
  }, [data, reset])
  const stats = useFieldArray({ control, name: 'stats' })

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return
    const handler = (e) => e.preventDefault()
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  const onSubmit = (values) =>
    save.mutate(values, {
      onSuccess: (saved) => {
        loadedVersion.current = saved.updatedAt
        reset(toForm(saved)) // saved values become the new baseline → isDirty = false, bar hides
      },
      onError: (err) => {
        const details = err.response?.data?.details
        if (details) Object.entries(details).forEach(([f, message]) => setError(f, { message }))
      },
    })

  if (isPending) return <div className="space-y-4"><Skeleton className="h-10 w-56" />{[1, 2, 3].map((n) => <Skeleton key={n} className="h-56 rounded-2xl" />)}</div>
  if (isError) return <ErrorState error={error} onRetry={refetch} />

  const errorCount = Object.keys(errors).length
  const bannerError = save.isError && !save.error.response?.data?.details ? getErrorMessage(save.error) : null

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl pb-28">
      <PageHeader
        title="Site Settings"
        description={data.updatedAt ? `Last saved ${formatDateTime(data.updatedAt)}` : 'Contact details, social links and text shown across the website.'}
        actions={
          <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-sm">
            <FiExternalLink size={14} /> Preview site
          </a>
        }
      />

      <div className="space-y-6">
        <Section title="Brand" description="Shown in the navbar, footer and copyright line.">
          <Field form={form} name="siteName" label="Site name" max={40} />
          <Field form={form} name="tagline" label="Footer tagline" max={300} textarea rows={2} />
        </Section>

        <Section title="Contact details" description="Contact page and footer. Leave a field empty to hide it.">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field form={form} name="contact.email" label="Email" type="email" placeholder="hello@yourdomain.com" />
            <Field form={form} name="contact.phone" label="Phone (as displayed)" placeholder="+91 98765 43210" />
            <Field form={form} name="contact.whatsapp" label="WhatsApp number" placeholder="919876543210" help="Digits only, with country code. Adds a 'Chat on WhatsApp' button." />
            <Field form={form} name="contact.hours" label="Working hours" placeholder="Mon–Sat, 10 AM – 7 PM" />
          </div>
          <Field form={form} name="contact.address" label="Address" max={200} textarea rows={2} />
          <Field
            form={form}
            name="contact.mapEmbedUrl"
            label="Google Map (optional)"
            placeholder="https://www.google.com/maps/embed?pb=…"
            help="Google Maps → search your office → Share → Embed a map → copy only the link inside src=&quot;…&quot;."
          />
        </Section>

        <Section title="Social media" description="Only networks with a link appear in the footer.">
          <div className="grid sm:grid-cols-2 gap-4">
            {SOCIALS.map(({ key, label, placeholder }) => (
              <Field key={key} form={form} name={`social.${key}`} label={label} placeholder={placeholder} type="url" />
            ))}
          </div>
        </Section>

        <Section title="Home page hero" description="The first thing visitors see.">
          <Field form={form} name="hero.badge" label="Badge (small text above the headline)" max={80} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field form={form} name="hero.title" label="Headline" max={80} />
            <Field form={form} name="hero.highlight" label="Headline, highlighted part" max={80} help="Shown on the next line in the gradient color." />
          </div>
          <Field form={form} name="hero.subtitle" label="Subtitle" max={300} textarea rows={3} />
        </Section>

        <Section title="Company stats" description="Animated numbers on the Home page and boxes on the About page. Up to 4. Keep them honest!">
          {stats.fields.length === 0 && <p className="text-sm text-slate-500">No stats: the section is hidden.</p>}
          {stats.fields.map((f, i) => (
            <div key={f.id} className="flex gap-2 items-start">
              <div className="grid grid-cols-[5.5rem_4rem_1fr] gap-2 flex-1">
                <div>
                  <input aria-label={`Stat ${i + 1} number`} type="number" min="0" className={inputCls(errors.stats?.[i]?.value)} {...register(`stats.${i}.value`, { valueAsNumber: true })} />
                  {errors.stats?.[i]?.value && <p className="mt-1 text-xs text-red-400">{errors.stats[i].value.message}</p>}
                </div>
                <input aria-label={`Stat ${i + 1} suffix`} placeholder="+" maxLength={4} className={inputCls(errors.stats?.[i]?.suffix)} {...register(`stats.${i}.suffix`)} />
                <div>
                  <input aria-label={`Stat ${i + 1} label`} placeholder="Projects Delivered" className={inputCls(errors.stats?.[i]?.label)} {...register(`stats.${i}.label`)} />
                  {errors.stats?.[i]?.label && <p className="mt-1 text-xs text-red-400">{errors.stats[i].label.message}</p>}
                </div>
              </div>
              <div className="flex">
                <button type="button" disabled={i === 0} onClick={() => stats.move(i, i - 1)} aria-label="Move up" className="p-2.5 text-slate-400 hover:text-white disabled:opacity-30"><FiArrowUp size={15} /></button>
                <button type="button" disabled={i === stats.fields.length - 1} onClick={() => stats.move(i, i + 1)} aria-label="Move down" className="p-2.5 text-slate-400 hover:text-white disabled:opacity-30"><FiArrowDown size={15} /></button>
                <button type="button" onClick={() => stats.remove(i)} aria-label={`Remove stat ${i + 1}`} className="p-2.5 text-slate-400 hover:text-red-300"><FiTrash2 size={15} /></button>
              </div>
            </div>
          ))}
          {stats.fields.length < 4 && (
            <button type="button" onClick={() => stats.append({ value: 0, suffix: '+', label: '' })} className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300">
              <FiPlus /> Add stat
            </button>
          )}
        </Section>

        <Section title="About page story" description="Leave a blank line between paragraphs.">
          <Field form={form} name="about.story" label="Our story" max={3000} textarea rows={10} />
        </Section>

        <Section title="SEO" description="How the site appears in Google results and the browser tab.">
          <Field form={form} name="seo.title" label="Page title" max={70} help="Aim for 50–60 characters." />
          <Field form={form} name="seo.description" label="Meta description" max={170} textarea rows={3} help="Aim for 140–160 characters. Mention what you do and where (e.g. Pune, Baramati)." />
        </Section>
      </div>

      {/* Sticky save bar */}
      <div className={`fixed bottom-0 left-0 right-0 lg:left-64 z-30 transition-transform duration-200 ${isDirty || save.isPending ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="max-w-3xl mx-4 sm:mx-6 lg:mx-8 mb-4 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 shadow-2xl">
          <p className="flex-1 text-sm text-slate-300 flex items-center gap-2">
            {bannerError ? <><FiAlertCircle className="text-red-400" /> {bannerError}</> : errorCount ? <><FiAlertCircle className="text-red-400" /> Fix the highlighted fields</> : 'You have unsaved changes'}
          </p>
          <button type="button" disabled={save.isPending} onClick={() => reset(toForm(data))} className="px-4 py-2 rounded-xl text-sm border border-slate-600 hover:bg-slate-700 disabled:opacity-50">
            Discard
          </button>
          <button type="submit" disabled={save.isPending} className="px-5 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70">
            {save.isPending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default Settings
