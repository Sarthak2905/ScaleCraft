import mongoose from 'mongoose'
import { contentPlugin, slugPlugin, imageSchema } from './plugins.js'

const projectSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 100 },
  description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 600 },
  image: { type: imageSchema, default: () => ({}) },
  tech: { type: [String], default: [] },
  // Free text so admins can add new categories; the filter list is built from what exists
  category: { type: String, required: [true, 'Category is required'], trim: true, index: true },
  link: { type: String, trim: true, default: '' },
  isFeatured: { type: Boolean, default: false }, // shown on the Home page
})

projectSchema.plugin(contentPlugin)
projectSchema.plugin(slugPlugin, { sourceField: 'title' })

export const Project = mongoose.model('Project', projectSchema)
