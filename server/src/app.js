// Builds and configures the Express app (middleware → routes → error handling).
// It does NOT start listening or connect to the DB — server.js does that.
// Keeping them separate means tests can import `app` without opening a port.
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import compression from 'compression'
import morgan from 'morgan'
import { env } from './config/env.js'
import apiRoutes from './routes/index.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'
import { originGuard } from './middleware/originGuard.js'
import { apiLimiter } from './middleware/rateLimit.js'
import { storageDriver, UPLOAD_DIR } from './utils/storage.js'

const app = express()

// How many proxies sit in front of us. Local/Render alone = 1. Render static-site rewrite → API = 2.
// Needed so req.ip is the VISITOR's IP (rate limits!) and secure cookies work.
// Check: GET /api/health → "clientIp" must be your real IP. See docs/DEPLOYMENT.md.
app.set('trust proxy', env.TRUST_PROXY)

// 1. Security headers (no "X-Powered-By: Express", nosniff, HSTS, frame denial…)
app.use(helmet())

// 2. gzip/brotli-size responses (JSON lists shrink ~70–80%)
app.use(compression())

// 3. CORS — only needed when the frontend calls the API on ANOTHER domain.
//    With the recommended static-site rewrite (/api → API service) the browser sees one domain.
app.use(
  cors({
    // Unknown origin → no CORS headers → the browser won't let that site READ our responses.
    // Blocking WRITES from other sites is originGuard's job (next middleware).
    origin: (origin, callback) => callback(null, !origin || env.CLIENT_URL.includes(origin)),
    credentials: true,
  })
)

// 4. CSRF protection: reject state-changing requests from other websites
app.use(originGuard)

// 5. Body + cookie parsing. JSON only — no urlencoded parser, so a plain HTML <form>
//    on another site can't submit data to us (another CSRF layer).
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

// 6. Request logging (dev: colorful & short; prod: Apache-style, without health-check noise)
app.use(
  env.isProd
    ? morgan('combined', { skip: (req) => req.originalUrl === '/api/health' })
    : morgan('dev')
)

// 7. Routes
app.get('/', (req, res) => res.json({ message: 'ScaleCraft API is running. Try GET /api/health' }))
app.use('/api', apiLimiter, apiRoutes)

// Dev-only local image storage (see utils/storage.js). Cloudinary serves its own files.
if (storageDriver === 'local') {
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', index: false, dotfiles: 'deny' }))
}

// 8. 404 + central error handler (must be last)
app.use(notFound)
app.use(errorHandler)

export default app
