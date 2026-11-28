import mongoose from 'mongoose'
import { contentPlugin, slugPlugin } from './plugins.js'

// Icon names the frontend knows how to render (react-icons/fi). Keep in sync with client iconMap.
export const SERVICE_ICONS = ['FiCode', 'FiBox', 'FiShoppingCart', 'FiCpu', 'FiLayout', 'FiTool', 'FiSmartphone', 'FiCloud', 'FiTrendingUp', 'FiShield']

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 80 },
  description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 400 },
  icon: { type: String, enum: SERVICE_ICONS, default: 'FiCode' },
  features: { type: [String], default: [] },
  // Tailwind gradient classes used by the card, e.g. "from-blue-500 to-indigo-600"
  color: { type: String, trim: true, default: 'from-blue-500 to-indigo-600' },
})

serviceSchema.plugin(contentPlugin)
serviceSchema.plugin(slugPlugin, { sourceField: 'title' })

export const Service = mongoose.model('Service', serviceSchema)
