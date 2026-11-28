import mongoose from 'mongoose'
import { contentPlugin, imageSchema } from './plugins.js'

// A client shown in the logo wall. If no logo image is uploaded, `initials` is displayed.
const clientSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
  initials: { type: String, trim: true, uppercase: true, maxlength: 4, default: '' },
  logo: { type: imageSchema, default: () => ({}) },
  website: { type: String, trim: true, default: '' },
})

clientSchema.pre('validate', function () {
  if (!this.initials && this.name) {
    this.initials = this.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }
})

clientSchema.plugin(contentPlugin)

export const Client = mongoose.model('Client', clientSchema)
