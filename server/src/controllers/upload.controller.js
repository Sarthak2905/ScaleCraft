// POST   /api/uploads           (admin)  multipart: image=<file>, folder=projects|team|…
// DELETE /api/uploads           (admin)  { publicId }  — only if no content item uses it
// GET    /api/uploads/config    (admin)  what the uploader UI needs to know
import { ApiError } from '../utils/ApiError.js'
import { uploadImage, deleteImage, storageDriver } from '../utils/storage.js'
import { isRealImage, MAX_UPLOAD_MB, ALLOWED_TYPES } from '../middleware/upload.js'
import { Project, TeamMember, Testimonial, Client } from '../models/index.js'
import { env } from '../config/env.js'

export const UPLOAD_FOLDERS = ['projects', 'team', 'testimonials', 'clients', 'misc']

// Which models store images, and in which field — used to check "is this image still in use?"
const IMAGE_REFS = [
  [Project, 'image'],
  [TeamMember, 'avatar'],
  [Testimonial, 'avatar'],
  [Client, 'logo'],
]

export const getUploadConfig = (req, res) => {
  res.json({ success: true, data: { driver: storageDriver, maxSizeMB: MAX_UPLOAD_MB, types: ALLOWED_TYPES, folders: UPLOAD_FOLDERS } })
}

export const createUpload = async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image received (form field must be named "image")')
  if (!isRealImage(req.file.buffer, req.file.mimetype)) {
    throw new ApiError(400, "This file isn't a valid image")
  }
  const folder = UPLOAD_FOLDERS.includes(req.body.folder) ? req.body.folder : 'misc'
  const image = await uploadImage(req.file.buffer, { folder, mimetype: req.file.mimetype })
  res.status(201).json({ success: true, data: image })
}

// Used by the admin form to clean up images uploaded but never saved (e.g. form cancelled)
export const removeUpload = async (req, res) => {
  const { publicId } = req.body
  // Only ids WE created: "local:<folder>/<uuid>.<ext>" or "<CLOUDINARY_FOLDER>/<folder>/…"
  const folders = UPLOAD_FOLDERS.join('|')
  const ours =
    new RegExp(`^local:(${folders})/[0-9a-f-]{36}\\.(jpg|png|webp|gif)$`).test(publicId) ||
    new RegExp(`^${env.cloudinary.folder}/(${folders})/[\\w-]+$`).test(publicId)
  if (!ours) throw new ApiError(400, 'Invalid image id')
  const inUse = await Promise.all(IMAGE_REFS.map(([Model, field]) => Model.exists({ [`${field}.publicId`]: publicId })))
  if (inUse.some(Boolean)) throw new ApiError(409, 'Image is still used by a content item')
  await deleteImage(publicId)
  res.json({ success: true, message: 'Image deleted' })
}
