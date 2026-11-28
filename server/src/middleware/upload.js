// Multer receives multipart/form-data uploads into MEMORY (a Buffer), never to a temp file.
// We then validate the bytes and hand them to utils/storage.js.
import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'

export const MAX_UPLOAD_MB = 5
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
// No SVG on purpose: SVG files can contain <script>, which would run on our domain.

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPG, PNG, WebP or GIF images are allowed'))
    }
    cb(null, true)
  },
}).single('image') // form field name

// The browser-reported mimetype can be faked. The first bytes of the file ("magic numbers")
// can't, so we check them too: a renamed .exe or .html won't pass.
const signatures = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  'image/gif': (b) => b.subarray(0, 4).toString('ascii') === 'GIF8',
  'image/webp': (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP',
}

export const isRealImage = (buffer, mimetype) => Boolean(buffer?.length >= 12 && signatures[mimetype]?.(buffer))
