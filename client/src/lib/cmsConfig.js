// ONE config describes every content type: its form fields, how a row looks in the list,
// and its validation. ResourcePage + ResourceForm read this and build the whole UI.
// Adding a new content type in the future = add an entry here (+ model/route on the server).
//
// Field types: text | textarea | url | select | tags | switch | rating | image | icon | gradient
import { z } from 'zod'
import { FiStar } from 'react-icons/fi'

// ---------- Service card gradients (must match tailwind.config.js safelist + server regex) ----------
export const GRADIENTS = [
  'from-blue-500 to-indigo-600',
  'from-cyan-500 to-blue-600',
  'from-purple-500 to-pink-600',
  'from-green-500 to-teal-600',
  'from-orange-500 to-red-600',
  'from-pink-500 to-rose-600',
  'from-indigo-500 to-violet-600',
  'from-emerald-500 to-cyan-600',
  'from-amber-500 to-orange-600',
  'from-sky-500 to-indigo-600',
  'from-fuchsia-500 to-purple-600',
  'from-teal-500 to-emerald-600',
]

// ---------- Zod schema built from the field list ----------
const isUrl = (v) => v === '' || /^https?:\/\/\S+$/i.test(v)

const fieldSchema = (f) => {
  switch (f.type) {
    case 'text':
    case 'textarea': {
      let s = z.string().trim()
      if (f.max) s = s.max(f.max, `Max ${f.max} characters`)
      if (f.required) s = s.min(1, `${f.label} is required`)
      return s
    }
    case 'url':
      return z.string().trim().refine(isUrl, 'Must start with http:// or https://')
    case 'select':
      return f.required ? z.string().min(1, `${f.label} is required`) : z.string()
    case 'tags':
      return z.array(z.string().trim().min(1).max(60)).max(20, 'Max 20 items')
    case 'switch':
      return z.boolean()
    case 'rating':
      return z.number().int().min(1).max(5)
    case 'image':
      // http(s) URL, or "/uploads/…" from the dev-only local storage
      return z.object({ url: z.string().trim().refine((v) => isUrl(v) || /^\/uploads\/[\w/.-]+$/.test(v), 'Image URL must start with https://'), publicId: z.string().optional() })
    case 'icon':
    case 'gradient':
      return z.string()
    default:
      return z.any()
  }
}

export const buildSchema = (fields) => z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)])))

const emptyFor = (f) =>
  ({ tags: [], switch: f.name === 'isPublished', rating: 5, image: { url: '', publicId: '' }, icon: 'FiCode', gradient: GRADIENTS[0] })[f.type] ?? ''

export const buildDefaults = (fields) => Object.fromEntries(fields.map((f) => [f.name, f.default ?? emptyFor(f)]))

// Turn a DB item into form values (fills gaps so every input is controlled)
export const toFormValues = (fields, item) =>
  Object.fromEntries(
    fields.map((f) => {
      const v = item?.[f.name]
      if (f.type === 'image') return [f.name, { url: v?.url || '', publicId: v?.publicId || '' }]
      return [f.name, v ?? f.default ?? emptyFor(f)]
    })
  )

// Shared fields
const published = { name: 'isPublished', label: 'Published', type: 'switch', help: 'Drafts are only visible here in the admin.' }
const slug = { name: 'slug', label: 'URL slug', type: 'text', max: 80, help: 'Leave empty to generate it from the title. Changing it breaks old links.' }

// ---------- The resources ----------
export const CMS = {
  services: {
    label: 'Services',
    singular: 'Service',
    description: 'What ScaleCraft offers. Shown on Home, the Services page, the footer and the contact form.',
    searchFields: ['title', 'description'],
    row: (i) => ({ title: i.title, subtitle: i.description, iconName: i.icon, gradient: i.color }),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 80, placeholder: 'Web Development' },
      { name: 'description', label: 'Short description', type: 'textarea', required: true, max: 400, rows: 3 },
      { name: 'icon', label: 'Icon', type: 'icon' },
      { name: 'color', label: 'Card color', type: 'gradient' },
      { name: 'features', label: 'Features', type: 'tags', placeholder: 'Type a feature, press Enter', help: 'Bullet points on the Services page.' },
      slug,
      published,
    ],
  },

  projects: {
    label: 'Projects',
    singular: 'Project',
    description: 'Portfolio. Featured projects appear on the Home page.',
    searchFields: ['title', 'category', 'description'],
    row: (i) => ({ title: i.title, subtitle: i.description, image: i.image?.url, badge: i.category }),
    toggles: [{ field: 'isFeatured', label: 'Featured on Home', icon: FiStar }],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 100 },
      { name: 'category', label: 'Category', type: 'text', required: true, max: 40, suggestions: 'projectCategories', help: 'Pick an existing one or type a new category.' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, max: 600, rows: 4 },
      { name: 'image', label: 'Cover image', type: 'image', aspect: 'video', folder: 'projects', help: 'Landscape works best (16:9).' },
      { name: 'tech', label: 'Tech stack', type: 'tags', placeholder: 'React, Node.js… press Enter' },
      { name: 'link', label: 'Live link', type: 'url', placeholder: 'https://…' },
      { name: 'isFeatured', label: 'Featured on Home page', type: 'switch', help: 'Up to 6 featured projects show on the Home page, in list order.' },
      slug,
      published,
    ],
  },

  team: {
    label: 'Team',
    singular: 'Team member',
    description: 'People shown on the About page.',
    searchFields: ['name', 'role'],
    row: (i) => ({ title: i.name, subtitle: i.role, image: i.avatar?.url, round: true }),
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 60 },
      { name: 'role', label: 'Role', type: 'text', required: true, max: 60, placeholder: 'Full-Stack Developer' },
      { name: 'avatar', label: 'Photo', type: 'image', aspect: 'square', folder: 'team', help: 'Square photo, face centred.' },
      { name: 'bio', label: 'Short bio', type: 'textarea', max: 400, rows: 3 },
      { name: 'linkedin', label: 'LinkedIn URL', type: 'url', placeholder: 'https://linkedin.com/in/…' },
      { name: 'twitter', label: 'Twitter / X URL', type: 'url', placeholder: 'https://x.com/…' },
      published,
    ],
  },

  testimonials: {
    label: 'Testimonials',
    singular: 'Testimonial',
    description: 'Client feedback on Home and Clients pages. Only publish real quotes from real clients.',
    searchFields: ['name', 'role', 'content'],
    row: (i) => ({ title: i.name, subtitle: `“${i.content}”`, image: i.avatar?.url, round: true, badge: `${'★'.repeat(i.rating || 5)}` }),
    fields: [
      { name: 'name', label: 'Client name', type: 'text', required: true, max: 60 },
      { name: 'role', label: 'Role & company', type: 'text', max: 80, placeholder: 'Owner, Patil Sarees' },
      { name: 'content', label: 'Testimonial', type: 'textarea', required: true, max: 800, rows: 5 },
      { name: 'rating', label: 'Rating', type: 'rating' },
      { name: 'avatar', label: 'Photo', type: 'image', aspect: 'square', folder: 'testimonials' },
      published,
    ],
  },

  clients: {
    label: 'Clients',
    singular: 'Client',
    description: 'Logo wall on the Clients page. Without a logo, the initials are shown.',
    searchFields: ['name'],
    row: (i) => ({ title: i.name, subtitle: i.website || 'No website', image: i.logo?.url, initials: i.initials }),
    fields: [
      { name: 'name', label: 'Client name', type: 'text', required: true, max: 60 },
      { name: 'initials', label: 'Initials', type: 'text', max: 4, help: 'Leave empty to use the first letters of the name.' },
      { name: 'logo', label: 'Logo', type: 'image', aspect: 'square', folder: 'clients', help: 'PNG with a transparent background looks best.' },
      { name: 'website', label: 'Website', type: 'url', placeholder: 'https://…' },
      published,
    ],
  },

  'case-studies': {
    label: 'Case Studies',
    singular: 'Case study',
    description: 'Challenge → solution → result stories on the Clients page.',
    searchFields: ['client', 'industry', 'result'],
    row: (i) => ({ title: i.client, subtitle: i.result, badge: i.industry }),
    fields: [
      { name: 'client', label: 'Client', type: 'text', required: true, max: 60 },
      { name: 'industry', label: 'Industry', type: 'text', max: 40, placeholder: 'Retail' },
      { name: 'challenge', label: 'Challenge', type: 'textarea', required: true, max: 600, rows: 3 },
      { name: 'solution', label: 'Solution', type: 'textarea', required: true, max: 600, rows: 3 },
      { name: 'result', label: 'Result', type: 'textarea', required: true, max: 600, rows: 3 },
      published,
    ],
  },

  faqs: {
    label: 'FAQs',
    singular: 'FAQ',
    description: 'Questions on the Home page.',
    searchFields: ['question', 'answer'],
    row: (i) => ({ title: i.question, subtitle: i.answer }),
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, max: 200 },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true, max: 1500, rows: 6 },
      published,
    ],
  },
}

// Form values → API body. Empty slug is left out so the server generates one.
export const toPayload = (values) => {
  const body = { ...values }
  if ('slug' in body && !body.slug?.trim()) delete body.slug
  return body
}
