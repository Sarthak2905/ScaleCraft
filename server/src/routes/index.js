// Central router: every feature's routes get mounted here under /api.
// app.js only needs to know about this one file.
import { Router } from 'express'
import healthRoutes from './health.routes.js'
import authRoutes from './auth.routes.js'
import { contentRouters } from './content.routes.js'
import inquiryRoutes from './inquiry.routes.js'
import uploadRoutes from './upload.routes.js'
import settingsRoutes from './settings.routes.js'

const router = Router()

router.use('/health', healthRoutes)
router.use('/auth', authRoutes)

// /services, /projects, /team, /testimonials, /clients, /case-studies, /faqs
for (const [path, contentRouter] of Object.entries(contentRouters)) {
  router.use(path, contentRouter)
}

router.use('/inquiries', inquiryRoutes)
router.use('/uploads', uploadRoutes)
router.use('/settings', settingsRoutes)


export default router
