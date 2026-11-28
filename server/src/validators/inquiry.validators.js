import { z } from 'zod'
import { BUSINESS_TYPES, INQUIRY_STATUSES } from '../models/Inquiry.js'

// Public contact form. The client uses the same rules (client/src/lib/validation.js).
export const inquiryCreateSchema = z.object({
  name: z.string({ error: 'Name is required' }).trim().min(2, 'Please enter your full name').max(80, 'Name is too long'),
  email: z.string({ error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email address').max(120),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\+?[\d\s-]{7,20}$/.test(v), 'Enter a valid phone number')
    .optional()
    .default(''),
  businessType: z.enum(BUSINESS_TYPES, { error: 'Please select your business type' }),
  service: z.string().trim().max(80).optional().default(''),
  message: z
    .string({ error: 'Message is required' })
    .trim()
    .min(10, 'Tell us a bit more (at least 10 characters)')
    .max(3000, 'Message is too long (max 3000 characters)'),

  // --- Bot traps (see inquiry.controller.js) ---
  website: z.string().optional(), // honeypot: hidden field, humans leave it empty
  startedAt: z.number().optional(), // when the form was opened (ms timestamp)
})

export const inquiryStatusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES, { error: `Status must be one of: ${INQUIRY_STATUSES.join(', ')}` }),
})

export const inquiryNoteSchema = z.object({
  text: z.string({ error: 'Note text is required' }).trim().min(1, 'Note cannot be empty').max(2000),
})
