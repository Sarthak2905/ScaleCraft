import mongoose from 'mongoose'
import { contentPlugin, imageSchema } from './plugins.js'

const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
  role: { type: String, trim: true, maxlength: 80, default: '' }, // e.g. "CEO, NexCart"
  avatar: { type: imageSchema, default: () => ({}) },
  content: { type: String, required: [true, 'Testimonial text is required'], trim: true, maxlength: 800 },
  rating: { type: Number, min: 1, max: 5, default: 5 },
})

testimonialSchema.plugin(contentPlugin)

export const Testimonial = mongoose.model('Testimonial', testimonialSchema)
