import { Router } from 'express'
import { login, logout, getMe, changePassword } from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { loginLimiter } from '../middleware/rateLimit.js'
import { loginSchema, changePasswordSchema } from '../validators/auth.validators.js'

const router = Router()

// Middleware runs left → right: rate limit → validate body → controller
router.post('/login', loginLimiter, validate(loginSchema), login)
router.post('/logout', logout)
router.get('/me', protect, getMe)
router.patch('/change-password', protect, validate(changePasswordSchema), changePassword)

export default router
