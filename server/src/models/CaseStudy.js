import mongoose from 'mongoose'
import { contentPlugin } from './plugins.js'

const caseStudySchema = new mongoose.Schema({
  client: { type: String, required: [true, 'Client name is required'], trim: true, maxlength: 60 },
  industry: { type: String, trim: true, maxlength: 40, default: '' },
  challenge: { type: String, required: [true, 'Challenge is required'], trim: true, maxlength: 600 },
  solution: { type: String, required: [true, 'Solution is required'], trim: true, maxlength: 600 },
  result: { type: String, required: [true, 'Result is required'], trim: true, maxlength: 600 },
})

caseStudySchema.plugin(contentPlugin)

export const CaseStudy = mongoose.model('CaseStudy', caseStudySchema)
