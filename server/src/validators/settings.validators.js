import { z } from 'zod'
import { SOCIAL_NETWORKS } from '../models/Settings.js'

const text = (max, label) => z.string().trim().max(max, `${label} must be at most ${max} characters`)
const required = (max, label) => text(max, label).min(1, `${label} is required`)
const httpsUrl = (label) =>
  z.string().trim().max(200).refine((v) => v === '' || /^https:\/\/\S+$/i.test(v), `${label} must start with https://`)

export const settingsSchema = z.object({
  siteName: required(40, 'Site name'),
  tagline: text(300, 'Tagline'),
  contact: z.object({
    email: z.string().trim().refine((v) => v === '' || z.email().safeParse(v).success, 'Enter a valid email'),
    phone: text(30, 'Phone'),
    // Digits only with country code, e.g. 919876543210 — used for wa.me links
    whatsapp: z.string().trim().refine((v) => v === '' || /^\d{10,15}$/.test(v), 'Digits only, with country code (e.g. 919876543210)'),
    address: text(200, 'Address'),
    // Only Google Maps embed links may become an <iframe> on our site
    mapEmbedUrl: z
      .string()
      .trim()
      .max(1000)
      .refine((v) => v === '' || /^https:\/\/www\.google\.com\/maps\/embed\?\S+$/.test(v), 'Paste the link from Google Maps → Share → Embed a map (starts with https://www.google.com/maps/embed?)'),
    hours: text(80, 'Working hours'),
  }),
  social: z.object(Object.fromEntries(SOCIAL_NETWORKS.map((n) => [n, httpsUrl(n)]))),
  hero: z.object({
    badge: text(80, 'Badge'),
    title: required(80, 'Headline'),
    highlight: text(80, 'Highlighted text'),
    subtitle: text(300, 'Subtitle'),
  }),
  stats: z
    .array(
      z.object({
        value: z.number({ error: 'Enter a number' }).int('Whole numbers only').min(0).max(1000000),
        suffix: text(4, 'Suffix'),
        label: required(40, 'Label'),
      })
    )
    .max(4, 'Maximum 4 stats'),
  about: z.object({ story: text(3000, 'Story') }),
  seo: z.object({
    title: text(70, 'SEO title'),
    description: text(170, 'SEO description'),
  }),
})
