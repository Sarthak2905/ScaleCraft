import { Router } from 'express'
import { getSettings, updateSettings } from '../controllers/settings.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { settingsSchema } from '../validators/settings.validators.js'

const router = Router()

router.get('/', getSettings)
router.put('/', protect, validate(settingsSchema), updateSettings)

export default router
