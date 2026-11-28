// Lead inbox: public submission + admin management.
import { Inquiry, INQUIRY_STATUSES } from '../models/Inquiry.js'
import { ApiError } from '../utils/ApiError.js'
import { sendMail } from '../utils/mailer.js'
import { newInquiryAdminEmail, inquiryAutoReplyEmail } from '../utils/emailTemplates.js'
import { env } from '../config/env.js'

const MIN_FILL_TIME_MS = 3000 // a human can't fill the form in under 3 seconds
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Emails are sent AFTER responding, so the visitor never waits on (or sees errors from) SMTP.
const sendInquiryEmails = async (inquiry) => {
  try {
    // replyTo = visitor's email → hitting "Reply" in Gmail answers the lead directly
    const sent = await sendMail({
      to: env.mail.notifyTo || '(set NOTIFY_EMAIL in .env)',
      replyTo: inquiry.email,
      ...newInquiryAdminEmail(inquiry),
    })
    if (env.mail.autoReply) {
      await sendMail({ to: inquiry.email, ...inquiryAutoReplyEmail(inquiry) })
    }
    if (sent) await Inquiry.updateOne({ _id: inquiry._id }, { notificationSent: true })
  } catch (err) {
    // The inquiry is already saved; a failed email must never lose a lead
    console.error(`⚠️  Inquiry ${inquiry._id} saved, but email failed: ${err.message}`)
  }
}

// POST /api/inquiries  (public)
export const createInquiry = async (req, res) => {
  const { website, startedAt, ...fields } = req.body
  const success = { success: true, message: "Thanks! We've received your message and will reply within 24 hours." }

  // Bot traps. Either way the reply is the SAME success message, so a bot learns nothing.
  // 1) Honeypot filled → certainly a bot → save nothing.
  if (website) {
    console.warn(`🤖 Honeypot submission dropped from ${req.ip}`)
    return res.status(201).json(success)
  }
  // 2) Submitted in < 3s → very likely a bot, but a false positive would lose a real lead,
  //    so we keep it with status "spam" (reviewable in the inbox) and send no emails.
  const tooFast = Boolean(startedAt) && Date.now() - startedAt < MIN_FILL_TIME_MS

  const inquiry = await Inquiry.create({
    ...fields,
    ...(tooFast && { status: 'spam' }),
    meta: {
      ip: req.ip,
      userAgent: req.get('user-agent')?.slice(0, 300),
      referrer: req.get('referer')?.slice(0, 300),
    },
  })

  if (tooFast) {
    console.warn(`🤖 Fast submission saved as spam: ${inquiry._id} from ${req.ip}`)
    return res.status(201).json(success)
  }

  res.status(201).json({ ...success, id: inquiry._id })
  sendInquiryEmails(inquiry) // fire-and-forget (it handles its own errors)
}

// GET /api/inquiries?status=new&search=raj&page=1&limit=20   (admin)
export const listInquiries = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20))
  const { status, search, unread } = req.query

  const filter = {}
  if (status && INQUIRY_STATUSES.includes(status)) filter.status = status
  else filter.status = { $ne: 'spam' } // spam hidden unless asked for
  if (unread === 'true') filter.readAt = { $exists: false }
  if (search) {
    const rx = new RegExp(escapeRegex(String(search).trim().slice(0, 100)), 'i')
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { message: rx }]
  }

  const [data, total] = await Promise.all([
    Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-notes -meta -__v') // list view doesn't need the heavy parts
      .lean(),
    Inquiry.countDocuments(filter),
  ])

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  })
}

// GET /api/inquiries/stats   (admin) — numbers for dashboard cards + sidebar badge
export const getInquiryStats = async (req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const [byStatus, unread, lastWeek] = await Promise.all([
    Inquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Inquiry.countDocuments({ readAt: { $exists: false }, status: { $ne: 'spam' } }),
    Inquiry.countDocuments({ createdAt: { $gte: weekAgo }, status: { $ne: 'spam' } }),
  ])

  const counts = Object.fromEntries(INQUIRY_STATUSES.map((s) => [s, 0]))
  for (const { _id, count } of byStatus) counts[_id] = count
  const total = Object.entries(counts).reduce((sum, [s, n]) => (s === 'spam' ? sum : sum + n), 0)

  res.json({ success: true, data: { total, unread, lastWeek, byStatus: counts } })
}

const findOr404 = async (id) => {
  const inquiry = await Inquiry.findById(id)
  if (!inquiry) throw new ApiError(404, 'Inquiry not found')
  return inquiry
}

// GET /api/inquiries/:id   (admin) — opening it marks it as read
export const getInquiry = async (req, res) => {
  const inquiry = await findOr404(req.params.id)
  if (!inquiry.readAt) {
    inquiry.readAt = new Date()
    await inquiry.save()
  }
  res.json({ success: true, data: inquiry })
}

// PATCH /api/inquiries/:id   (admin)  body: { status }
export const updateInquiryStatus = async (req, res) => {
  const inquiry = await findOr404(req.params.id)
  inquiry.status = req.body.status
  await inquiry.save()
  res.json({ success: true, message: `Marked as ${inquiry.status}`, data: inquiry })
}

// PATCH /api/inquiries/:id/unread   (admin)
export const markInquiryUnread = async (req, res) => {
  const inquiry = await findOr404(req.params.id)
  inquiry.readAt = undefined
  await inquiry.save()
  res.json({ success: true, message: 'Marked as unread', data: inquiry })
}

// POST /api/inquiries/:id/notes   (admin)  body: { text }
export const addInquiryNote = async (req, res) => {
  const inquiry = await findOr404(req.params.id)
  inquiry.notes.push({ text: req.body.text, author: req.admin._id, authorName: req.admin.name })
  await inquiry.save()
  res.status(201).json({ success: true, message: 'Note added', data: inquiry })
}

// DELETE /api/inquiries/:id/notes/:noteId   (admin)
export const deleteInquiryNote = async (req, res) => {
  const inquiry = await findOr404(req.params.id)
  const note = inquiry.notes.id(req.params.noteId)
  if (!note) throw new ApiError(404, 'Note not found')
  note.deleteOne()
  await inquiry.save()
  res.json({ success: true, message: 'Note deleted', data: inquiry })
}

// DELETE /api/inquiries/:id   (admin)
export const deleteInquiry = async (req, res) => {
  const inquiry = await Inquiry.findByIdAndDelete(req.params.id)
  if (!inquiry) throw new ApiError(404, 'Inquiry not found')
  res.json({ success: true, message: 'Inquiry deleted', id: inquiry._id })
}
