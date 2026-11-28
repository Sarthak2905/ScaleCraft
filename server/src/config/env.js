// Loads .env once and exposes a validated, typed config object.
// Every other file imports `env` from here instead of reading process.env directly,
// so a missing variable fails loudly at startup instead of deep inside a request.
import dotenv from 'dotenv'

dotenv.config({ quiet: true })

const required = ['MONGO_URI', 'CLIENT_URL', 'JWT_SECRET']
const missing = required.filter((key) => !process.env[key])

if (missing.length) {
  console.error(`❌ Missing required env vars: ${missing.join(', ')}`)
  console.error('   Copy server/.env.example to server/.env and fill them in.')
  process.exit(1)
}

if (process.env.JWT_SECRET.length < 32) {
  console.error('❌ JWT_SECRET must be at least 32 characters long.')
  console.error(`   Generate one: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
  process.exit(1)
}

const isProd = process.env.NODE_ENV === 'production'

// Production-only sanity checks: things that "work" locally but are wrong live
if (isProd) {
  const problems = []
  if (process.env.CLIENT_URL.includes('localhost')) problems.push('CLIENT_URL still points to localhost')
  if (/replace-me|changeme|secret/i.test(process.env.JWT_SECRET)) problems.push('JWT_SECRET looks like a placeholder')
  if (problems.length) {
    console.error(`❌ Production config problems:\n   - ${problems.join('\n   - ')}`)
    process.exit(1)
  }
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI,
  // Comma-separated list, e.g. the Render site URL + a custom domain
  CLIENT_URL: process.env.CLIENT_URL.split(',').map((url) => url.trim()),
  isProd,
  TRUST_PROXY: Number(process.env.TRUST_PROXY ?? 1),

  // Auth (Phase 2)
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COOKIE_NAME: 'sc_token',
  // 'lax' (default) works when the site and API share a domain (static-site /api rewrite, recommended).
  // Use 'none' ONLY if the frontend calls the API directly on another domain.
  COOKIE_SAME_SITE: process.env.COOKIE_SAME_SITE === 'none' ? 'none' : 'lax',

  // Email (Phase 5). All optional: without SMTP, emails are printed to the terminal.
  mail: {
    enabled: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || `ScaleCraft <${process.env.SMTP_USER}>`,
    // Who gets "new inquiry" alerts (comma-separate for several people)
    notifyTo: process.env.NOTIFY_EMAIL || process.env.SMTP_USER || '',
    autoReply: process.env.INQUIRY_AUTO_REPLY !== 'false', // thank-you email to the visitor
  },

  // Image uploads (Phase 8). With all three Cloudinary values → Cloudinary.
  // Without them → local disk (development only; refused in production).
  cloudinary: {
    enabled: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET),
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    folder: process.env.CLOUDINARY_FOLDER || 'scalecraft',
  },
}
