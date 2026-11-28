// Shared schema pieces every content model uses.
import mongoose from 'mongoose'
import { slugify } from '../utils/slugify.js'

// An uploaded image. `publicId` is Cloudinary's id (Phase 8) — needed to delete the old file
// when an image is replaced. Seeded/external images just have a url.
export const imageSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, default: '' },
  },
  { _id: false }
)

// Adds `order` (manual sort position) and `isPublished` (draft vs live) to a schema,
// plus a clean toJSON (no __v).
export const contentPlugin = (schema) => {
  schema.add({
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  })
  schema.set('timestamps', true)
  schema.set('toJSON', {
    transform: (_doc, ret) => {
      delete ret.__v
      return ret
    },
  })
}

// Adds a unique `slug` (used in URLs, e.g. /projects/nexcart-e-commerce-platform).
// - Generated from `sourceField` when empty.
// - If an admin types a slug, it's cleaned with slugify().
// - Editing the title later does NOT change the slug, so old links keep working.
// - Duplicates get a suffix: "web-development" → "web-development-2".
export const slugPlugin = (schema, { sourceField = 'title' } = {}) => {
  schema.add({ slug: { type: String, unique: true, lowercase: true, trim: true } })

  schema.pre('validate', async function () {
    let base
    if (this.slug && this.isModified('slug')) base = slugify(this.slug)
    else if (!this.slug) base = slugify(this.get(sourceField))
    else return
    base ||= 'item'

    let candidate = base
    let n = 2
    while (await this.constructor.exists({ slug: candidate, _id: { $ne: this._id } })) {
      candidate = `${base}-${n++}`
    }
    this.slug = candidate
  })
}
