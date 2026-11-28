// Admin authentication: login, logout, current admin, change password.
import { Admin } from '../models/Admin.js'
import { ApiError } from '../utils/ApiError.js'
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/token.js'

// POST /api/auth/login   body: { email, password }
export const login = async (req, res) => {
  const { email, password } = req.body

  // password has select:false, so we must ask for it explicitly
  const admin = await Admin.findOne({ email }).select('+password')

  // Same message for "no such email" and "wrong password",
  // so attackers can't find out which emails have accounts.
  if (!admin || !(await admin.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password')
  }

  admin.lastLoginAt = new Date()
  await admin.save({ validateBeforeSave: false })

  setAuthCookie(res, signToken(admin._id))
  res.json({ success: true, message: 'Logged in', admin }) // toJSON strips password
}

// POST /api/auth/logout
export const logout = (req, res) => {
  clearAuthCookie(res)
  res.json({ success: true, message: 'Logged out' })
}

// GET /api/auth/me   (protected) — the React app calls this on load to know if you're logged in
export const getMe = (req, res) => {
  res.json({ success: true, admin: req.admin })
}

// PATCH /api/auth/change-password   (protected)   body: { currentPassword, newPassword }
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const admin = await Admin.findById(req.admin._id).select('+password')

  if (!(await admin.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect', { currentPassword: 'Incorrect password' })
  }

  admin.password = newPassword // pre-save hook hashes it and sets passwordChangedAt
  await admin.save()

  // Every token issued before this moment is now rejected by `protect`.
  // Give THIS browser a fresh token so it stays logged in.
  setAuthCookie(res, signToken(admin._id))
  res.json({ success: true, message: 'Password changed' })
}
