import { Router } from 'express'
import { z } from 'zod'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { imageUpload } from '../middleware/upload.js'
import { uploadLimiter } from '../middleware/rateLimit.js'
import { createUpload, removeUpload, getUploadConfig } from '../controllers/upload.controller.js'

const router = Router()
router.use(protect) // all upload routes are admin-only

router.get('/config', getUploadConfig)
// protect runs BEFORE multer, so anonymous users can't even stream a file to us
router.post('/', uploadLimiter, imageUpload, createUpload)
router.delete('/', validate(z.object({ publicId: z.string().trim().min(1).max(200) })), removeUpload)

export default router
