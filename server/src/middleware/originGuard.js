// CSRF guard. Browsers attach our login cookie to requests made FROM ANY website.
// A malicious page could POST to /api/services and the cookie would ride along.
// Browsers always send an `Origin` header on cross-site POST/PUT/PATCH/DELETE, so:
// if Origin is present and isn't one of OUR sites → 403.
// (Requests without Origin — curl, Postman, server-to-server — can't carry a victim's cookie.)
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']

export const originGuard = (req, res, next) => {
  if (SAFE_METHODS.includes(req.method)) return next()
  const origin = req.get('origin')
  if (!origin) return next()

  // Same-origin requests (e.g. through the static-site /api rewrite, the host is the site itself)
  const host = req.get('x-forwarded-host') || req.get('host')
  const sameHost = (() => {
    try {
      return new URL(origin).host === host
    } catch {
      return false
    }
  })()

  if (sameHost || env.CLIENT_URL.includes(origin)) return next()
  next(new ApiError(403, 'Request blocked: unknown origin'))
}
