import mongoose from 'mongoose'
import { contentPlugin } from './plugins.js'

const faqSchema = new mongoose.Schema({
  question: { type: String, required: [true, 'Question is required'], trim: true, maxlength: 200 },
  answer: { type: String, required: [true, 'Answer is required'], trim: true, maxlength: 1500 },
})

faqSchema.plugin(contentPlugin)

export const Faq = mongoose.model('Faq', faqSchema)
