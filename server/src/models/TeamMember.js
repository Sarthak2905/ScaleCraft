import mongoose from 'mongoose'
import { contentPlugin, imageSchema } from './plugins.js'

const teamMemberSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
  role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 60 },
  bio: { type: String, trim: true, maxlength: 400, default: '' },
  avatar: { type: imageSchema, default: () => ({}) },
  linkedin: { type: String, trim: true, default: '' },
  twitter: { type: String, trim: true, default: '' },
})

teamMemberSchema.plugin(contentPlugin)

export const TeamMember = mongoose.model('TeamMember', teamMemberSchema)
