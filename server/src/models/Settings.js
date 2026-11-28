// Site-wide settings: ONE document (a "singleton"), identified by key: 'site'.
// Defaults = what the site showed before Phase 9, so nothing changes until an admin edits.
import mongoose from 'mongoose'

export const SOCIAL_NETWORKS = ['linkedin', 'instagram', 'facebook', 'twitter', 'github', 'youtube']

export const DEFAULT_SETTINGS = {
  siteName: 'ScaleCraft',
  tagline: 'We craft software that helps you scale. Partnering with small and growing businesses to build digital products that matter.',
  contact: {
    email: 'hello@scalecraft.dev',
    phone: '+1 (555) 000-0000',
    whatsapp: '',
    address: 'San Francisco, CA, USA',
    mapEmbedUrl: '',
    hours: 'Mon–Sat, 10:00 AM – 7:00 PM',
  },
  social: { linkedin: '', instagram: '', facebook: '', twitter: '', github: '', youtube: '' },
  hero: {
    badge: 'Software Agency for Growing Businesses',
    title: 'We Craft Software That',
    highlight: 'Helps You Scale',
    subtitle: 'From sleek websites to complex business applications — we build digital products that drive real growth for small and scaling businesses.',
  },
  stats: [
    { value: 50, suffix: '+', label: 'Projects Delivered' },
    { value: 30, suffix: '+', label: 'Happy Clients' },
    { value: 4, suffix: '+', label: 'Years Experience' },
    { value: 99, suffix: '%', label: 'Client Satisfaction' },
  ],
  about: {
    story:
      "ScaleCraft was born from a simple observation: small and medium-sized businesses deserve the same quality of software that enterprise companies get — but they often can't access it because of cost, complexity, or communication barriers with technical teams.\n\nFounded in 2020, we set out to change that. We built a team that combines deep technical expertise with a genuine passion for business growth. We don't just write code — we understand your customers, your industry, and your goals.\n\nSince then, we've helped 50+ businesses across retail, healthcare, fintech, and more to build digital products that genuinely moved the needle. And we're just getting started.",
  },
  seo: {
    title: 'ScaleCraft Software | We craft software that helps you scale',
    description: 'ScaleCraft Software - We craft software that helps you scale. Professional web development, custom software, e-commerce, AI integrations and more.',
  },
}

const str = (max) => ({ type: String, trim: true, maxlength: max, default: '' })

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true, immutable: true },
    siteName: str(40),
    tagline: str(300),
    contact: {
      email: str(120),
      phone: str(30),
      whatsapp: str(20),
      address: str(200),
      mapEmbedUrl: str(1000),
      hours: str(80),
    },
    social: Object.fromEntries(SOCIAL_NETWORKS.map((n) => [n, str(200)])),
    hero: { badge: str(80), title: str(80), highlight: str(80), subtitle: str(300) },
    stats: {
      type: [
        new mongoose.Schema(
          { value: { type: Number, min: 0, max: 1000000 }, suffix: str(4), label: str(40) },
          { _id: false }
        ),
      ],
      default: [],
    },
    about: { story: str(3000) },
    seo: { title: str(70), description: str(170) },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
)

settingsSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v
    delete ret._id
    delete ret.key
    return ret
  },
})

export const Settings = mongoose.model('Settings', settingsSchema)

// Always returns the settings document, creating it with defaults the first time
export const getSiteSettings = async () => {
  const existing = await Settings.findOne({ key: 'site' })
  if (existing) return existing
  try {
    return await Settings.create({ key: 'site', ...DEFAULT_SETTINGS })
  } catch (err) {
    if (err.code === 11000) return Settings.findOne({ key: 'site' }) // two first requests at once
    throw err
  }
}
