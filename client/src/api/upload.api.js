import { api } from '../lib/api'

export const MAX_UPLOAD_MB = 5
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// POST multipart/form-data. onProgress(0–100) drives the progress bar.
export const uploadImage = async (file, folder, onProgress) => {
  const form = new FormData()
  form.append('folder', folder) // text fields BEFORE the file, so multer has them when the file arrives
  form.append('image', file)
  const { data } = await api.post('/uploads', form, {
    timeout: 60000, // big images on slow mobile data
    onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
  })
  return data.data // { url, publicId, width, height }
}

// Deletes an upload that was never saved to any item (server refuses if it's in use)
export const discardUpload = (publicId) => api.delete('/uploads', { data: { publicId } }).catch(() => {})
