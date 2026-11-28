// A lead submitted through the Contact form. Admins manage these in the inbox (Phase 7).
import mongoose from 'mongoose'

export const BUSINESS_TYPES = ['Startup', 'Small Business', 'Medium Business', 'Enterprise', 'Non-profit', 'Personal Project']

// Lead pipeline. "spam" lets an admin bin junk without deleting evidence.
export const INQUIRY_STATUSES = ['new', 'contacted', 'in-progress', 'won', 'lost', 'spam']

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    authorName: String, // copied so the note still reads well if the admin is deleted
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    businessType: { type: String, enum: BUSINESS_TYPES, required: true },
    service: { type: String, trim: true, maxlength: 80, default: '' }, // service they're interested in
    message: { type: String, required: true, trim: true, maxlength: 3000 },

    status: { type: String, enum: INQUIRY_STATUSES, default: 'new', index: true },
    notes: { type: [noteSchema], default: [] },
    readAt: Date, // set the first time an admin opens it → "unread" badge

    // Request metadata — helps spot spam and know where leads come from
    meta: {
      ip: String,
      userAgent: String,
      referrer: String,
    },
    notificationSent: { type: Boolean, default: false },
  },
  { timestamps: true }
)

// Inbox is listed newest first, often filtered by status
inquirySchema.index({ createdAt: -1 })
inquirySchema.index({ status: 1, createdAt: -1 })

inquirySchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v
    return ret
  },
})

export const Inquiry = mongoose.model('Inquiry', inquirySchema)
