// Reusable request validator built on Zod.
//   router.post('/login', validate(loginSchema), login)
// If the body is valid, req.body is REPLACED with the parsed, cleaned data
// (trimmed, lowercased, unknown fields removed). If not → 400 with per-field messages.
import { ApiError } from '../utils/ApiError.js'

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {})
  if (!result.success) {
    const details = {}
    for (const issue of result.error.issues) {
      const field = issue.path.join('.') || 'body'
      details[field] ??= issue.message // keep the first message per field
    }
    throw new ApiError(400, 'Validation failed', details)
  }
  req.body = result.data
  next()
}
