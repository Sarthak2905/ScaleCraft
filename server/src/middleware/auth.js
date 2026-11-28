// `protect` guards admin-only routes. Put it before any controller that needs a logged-in admin:
//   router.post('/', protect, createProject)
// On success it attaches the admin document to `req.admin`.
import { Admin } from '../models/Admin.js'
import { ApiError } from '../utils/ApiError.js'
import { verifyToken } from '../utils/token.js'
import { env } from '../config/env.js'

export const protect = async (req, res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME]
  if (!token) throw new ApiError(401, 'Not logged in')

  let payload
  try {
    payload = verifyToken(token)
  } catch (err) {
    throw new ApiError(401, err.name === 'TokenExpiredError' ? 'Session expired, please log in again' : 'Invalid session')
  }

  const admin = await Admin.findById(payload.sub)
  if (!admin) throw new ApiError(401, 'Account no longer exists')
  if (admin.changedPasswordAfter(payload.iat)) {
    throw new ApiError(401, 'Password was changed, please log in again')
  }

  req.admin = admin
  next()
}

// Optional extra guard: restrictTo('superadmin') for things like managing other admins
export const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.admin?.role)) throw new ApiError(403, 'You do not have permission for this action')
  next()
}
