// The ONE place every error ends up. Express knows this is an error handler
// because it takes 4 arguments (err, req, res, next).
// In Express 5, errors thrown inside async route handlers arrive here automatically.
import { env } from '../config/env.js'

export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Something went wrong'
  let details = err.details

  // Translate common Mongoose errors into friendly 4xx responses
  if (err.name === 'CastError') {
    statusCode = 400
    message = `Invalid ${err.path}: ${err.value}`
  }
  if (err.name === 'ValidationError') {
    statusCode = 400
    message = 'Validation failed'
    details = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]))
  }
  if (err.code === 11000) {
    statusCode = 409
    message = `Duplicate value for: ${Object.keys(err.keyValue || {}).join(', ')}`
  }
  // File upload errors from multer (too big, wrong field name, too many files)
  if (err.name === 'MulterError') {
    statusCode = 400
    message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 5 MB)'
      : err.code === 'LIMIT_UNEXPECTED_FILE' ? 'Upload one image in a field named "image"'
      : `Upload error: ${err.message}`
  }
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Invalid JSON in request body'
  }

  if (statusCode >= 500) console.error('💥', err)

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && env.isProd ? 'Internal server error' : message,
    ...(details && { details }),
    ...(!env.isProd && statusCode >= 500 && { stack: err.stack }),
  })
}
