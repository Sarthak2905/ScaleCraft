// Image storage with two interchangeable "drivers" behind the same two functions:
//   uploadImage(buffer, { folder, mimetype }) → { url, publicId, width, height }
//   deleteImage(publicId)
// Controllers never know which one is active.
//   • Cloudinary — when CLOUDINARY_* are set (use this for real / production)
//   • Local disk — development fallback, files in server/uploads, served at /uploads
import { v2 as cloudinary } from 'cloudinary'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { env } from '../config/env.js'
import { ApiError } from './ApiError.js'

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads')
const LOCAL_PREFIX = 'local:'
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }

if (env.cloudinary.enabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  })
}

export const storageDriver = env.cloudinary.enabled ? 'cloudinary' : env.isProd ? 'none' : 'local'

// ---------- Cloudinary ----------
const cloudinaryUpload = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${env.cloudinary.folder}/${folder}`,
        resource_type: 'image',
        // Shrink huge phone photos on upload (max 1600px), keep aspect ratio
        transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
      },
      (err, result) => (err ? reject(err) : resolve(result))
    )
    stream.end(buffer)
  })

// ---------- public API ----------
export const uploadImage = async (buffer, { folder, mimetype }) => {
  if (storageDriver === 'cloudinary') {
    const r = await cloudinaryUpload(buffer, folder)
    return { url: r.secure_url, publicId: r.public_id, width: r.width, height: r.height }
  }
  if (storageDriver === 'local') {
    const name = `${randomUUID()}.${EXT[mimetype]}`
    await fs.mkdir(path.join(UPLOAD_DIR, folder), { recursive: true })
    await fs.writeFile(path.join(UPLOAD_DIR, folder, name), buffer)
    return { url: `/uploads/${folder}/${name}`, publicId: `${LOCAL_PREFIX}${folder}/${name}` }
  }
  throw new ApiError(503, 'Image uploads are not configured. Set CLOUDINARY_* environment variables.')
}

// Never throws: a failed cleanup must not break the request that triggered it
export const deleteImage = async (publicId) => {
  if (!publicId) return
  try {
    if (publicId.startsWith(LOCAL_PREFIX)) {
      const rel = publicId.slice(LOCAL_PREFIX.length)
      const file = path.resolve(UPLOAD_DIR, rel)
      if (!file.startsWith(UPLOAD_DIR + path.sep)) return // path traversal guard ("../../.env")
      await fs.unlink(file)
    } else if (env.cloudinary.enabled) {
      await cloudinary.uploader.destroy(publicId, { invalidate: true })
    }
    console.log(`🗑️  Deleted image ${publicId}`)
  } catch (err) {
    console.warn(`⚠️  Could not delete image ${publicId}: ${err.message}`)
  }
}

// Delete several in the background (used after updates/deletes)
export const deleteImagesLater = (publicIds) => {
  const ids = publicIds.filter(Boolean)
  if (ids.length) Promise.all(ids.map(deleteImage))
}
