// A custom Error that carries an HTTP status code.
// Controllers throw it: `throw new ApiError(404, 'Project not found')`
// and the central errorHandler turns it into a JSON response.
export class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.details = details // e.g. per-field validation errors
  }
}
