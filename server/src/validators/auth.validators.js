// Zod schemas describing what a valid request body looks like.
import { z } from 'zod'

const email = z.string({ error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email')

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string({ error: 'Current password is required' }).min(1, 'Current password is required'),
    newPassword: z
      .string({ error: 'New password is required' })
      .min(8, 'New password must be at least 8 characters')
      .max(72, 'New password must be at most 72 characters') // bcrypt only uses the first 72 bytes
      .regex(/[A-Za-z]/, 'New password must contain a letter')
      .regex(/[0-9]/, 'New password must contain a number'),
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    path: ['newPassword'],
    message: 'New password must be different from the current one',
  })
