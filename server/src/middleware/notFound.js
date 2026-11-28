// Runs only when no route matched. Hands a 404 ApiError to the error handler.
import { ApiError } from '../utils/ApiError.js'

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}
