// Zod schemas for creating/updating content. Unknown fields are STRIPPED (z.object default),
// so an admin request can't sneak in fields like `_id` or `createdAt`.
// `update` schemas are `.partial()` → send only the fields you're changing.
import { z } from 'zod'
import { SERVICE_ICONS } from '../models/Service.js'

// ---------- building blocks ----------
const text = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`)

const optionalText = (label, max) =>
  z.string().trim().max(max, `${label} must be at most ${max} characters`).optional()

const url = (label = 'URL') =>
  z
    .string()
    .trim()
    .refine((v) => v === '' || v === '#' || /^https?:\/\/\S+$/i.test(v), `${label} must start with http:// or https://`)
    .optional()

// Image: an http(s) URL (Cloudinary/external) or a dev-only local upload path "/uploads/…"
const imageUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v) || /^\/uploads\/[\w/.-]+$/.test(v), 'Image URL must start with https://')
  .optional()
const image = z.object({ url: imageUrl, publicId: z.string().trim().max(200).optional() }).optional()

const stringList = (label) =>
  z.array(z.string().trim().min(1).max(60), { error: `${label} must be a list` }).max(20, `Max 20 ${label}`).optional()

const common = {
  order: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
}

// Turns a create schema into an update schema: all fields optional, but at least one required
const toUpdate = (schema) =>
  schema.partial().refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' })

// Service gradient, e.g. "from-blue-500 to-indigo-600". Must match the Tailwind safelist in
// client/tailwind.config.js — any other class wouldn't exist in the CSS and the card would be blank.
const GRADIENT_COLORS = 'red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const GRADIENT_RX = new RegExp(`^from-(${GRADIENT_COLORS})-(400|500|600|700) to-(${GRADIENT_COLORS})-(400|500|600|700)$`)
const gradient = z.string().trim().regex(GRADIENT_RX, 'Pick a color from the palette').optional()

// ---------- per resource ----------
export const serviceCreate = z.object({
  title: text('Title', 80),
  slug: optionalText('Slug', 80),
  description: text('Description', 400),
  icon: z.enum(SERVICE_ICONS, { error: `Icon must be one of: ${SERVICE_ICONS.join(', ')}` }).optional(),
  features: stringList('features'),
  color: gradient,
  ...common,
})

export const projectCreate = z.object({
  title: text('Title', 100),
  slug: optionalText('Slug', 80),
  description: text('Description', 600),
  image,
  tech: stringList('tech items'),
  category: text('Category', 40),
  link: url('Link'),
  isFeatured: z.boolean().optional(),
  ...common,
})

export const teamMemberCreate = z.object({
  name: text('Name', 60),
  role: text('Role', 60),
  bio: optionalText('Bio', 400),
  avatar: image,
  linkedin: url('LinkedIn URL'),
  twitter: url('Twitter URL'),
  ...common,
})

export const testimonialCreate = z.object({
  name: text('Name', 60),
  role: optionalText('Role', 80),
  avatar: image,
  content: text('Testimonial text', 800),
  rating: z.number().int().min(1, 'Rating must be 1–5').max(5, 'Rating must be 1–5').optional(),
  ...common,
})

export const clientCreate = z.object({
  name: text('Name', 60),
  initials: optionalText('Initials', 4),
  logo: image,
  website: url('Website'),
  ...common,
})

export const caseStudyCreate = z.object({
  client: text('Client name', 60),
  industry: optionalText('Industry', 40),
  challenge: text('Challenge', 600),
  solution: text('Solution', 600),
  result: text('Result', 600),
  ...common,
})

export const faqCreate = z.object({
  question: text('Question', 200),
  answer: text('Answer', 1500),
  ...common,
})

export const schemas = {
  service: { create: serviceCreate, update: toUpdate(serviceCreate) },
  project: { create: projectCreate, update: toUpdate(projectCreate) },
  teamMember: { create: teamMemberCreate, update: toUpdate(teamMemberCreate) },
  testimonial: { create: testimonialCreate, update: toUpdate(testimonialCreate) },
  client: { create: clientCreate, update: toUpdate(clientCreate) },
  caseStudy: { create: caseStudyCreate, update: toUpdate(caseStudyCreate) },
  faq: { create: faqCreate, update: toUpdate(faqCreate) },
}

// PATCH /admin/reorder  body: { ids: ["id1", "id2", ...] } → order = position in the array
export const reorderSchema = z.object({
  ids: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id'), { error: 'ids must be an array' })
    .min(1, 'ids cannot be empty')
    .max(200),
})
