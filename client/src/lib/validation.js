// Contact form rules — same as server/src/validators/inquiry.validators.js.
// Client-side validation = instant feedback. Server-side = the real security. We need both.
import { z } from 'zod'

export const BUSINESS_TYPES = ['Startup', 'Small Business', 'Medium Business', 'Enterprise', 'Non-profit', 'Personal Project']

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(80, 'Name is too long'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\+?[\d\s-]{7,20}$/.test(v), 'Enter a valid phone number'),
  businessType: z.enum(BUSINESS_TYPES, { error: 'Please select your business type' }),
  service: z.string(),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a bit more (at least 10 characters)')
    .max(3000, 'Message is too long (max 3000 characters)'),
  website: z.string().optional(), // honeypot
})

export const MESSAGE_MAX = 3000
