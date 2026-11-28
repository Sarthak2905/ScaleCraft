import { Router } from 'express'
import {
  createInquiry, listInquiries, getInquiryStats, getInquiry, updateInquiryStatus,
  markInquiryUnread, addInquiryNote, deleteInquiryNote, deleteInquiry,
} from '../controllers/inquiry.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { inquiryLimiter } from '../middleware/rateLimit.js'
import { inquiryCreateSchema, inquiryStatusSchema, inquiryNoteSchema } from '../validators/inquiry.validators.js'

const router = Router()

// Public — the Contact form
router.post('/', inquiryLimiter, validate(inquiryCreateSchema), createInquiry)

// Admin — everything below requires login
router.use(protect)
router.get('/', listInquiries)
router.get('/stats', getInquiryStats) // before '/:id' so "stats" isn't read as an id
router.get('/:id', getInquiry)
router.patch('/:id', validate(inquiryStatusSchema), updateInquiryStatus)
router.patch('/:id/unread', markInquiryUnread)
router.post('/:id/notes', validate(inquiryNoteSchema), addInquiryNote)
router.delete('/:id/notes/:noteId', deleteInquiryNote)
router.delete('/:id', deleteInquiry)

export default router
