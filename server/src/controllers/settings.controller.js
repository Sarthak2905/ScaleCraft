import { getSiteSettings } from '../models/Settings.js'

// GET /api/settings  (public) — every page of the website reads this once
export const getSettings = async (req, res) => {
  const settings = await getSiteSettings()
  res.json({ success: true, data: settings })
}

// PUT /api/settings  (admin) — the admin form always sends the complete settings object
export const updateSettings = async (req, res) => {
  const settings = await getSiteSettings()
  settings.set({ ...req.body, updatedBy: req.admin._id })
  await settings.save()
  res.json({ success: true, message: 'Settings saved', data: settings })
}
