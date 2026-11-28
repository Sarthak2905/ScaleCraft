// Entry point: connect to MongoDB FIRST, then start listening.
// If the DB can't connect, the server never starts — no half-working API.
import { env } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'
import app from './app.js'
import { verifyMailer } from './utils/mailer.js'

const start = async () => {
  try {
    await connectDB()
    await verifyMailer()
    if (env.isProd && !env.cloudinary.enabled) console.warn('⚠️  CLOUDINARY_* not set: image uploads are disabled in production')
    const server = app.listen(env.PORT, () => {
      console.log(`🚀 API running on http://localhost:${env.PORT} (${env.NODE_ENV})`)
    })

    // Graceful shutdown: finish in-flight requests, close DB, then exit
    const shutdown = (signal) => {
      console.log(`\n${signal} received — shutting down...`)
      server.close(async () => {
        await disconnectDB()
        process.exit(0)
      })
    }
    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
  } catch (err) {
    console.error('❌ Failed to start server:', err.message)
    process.exit(1)
  }
}

process.on('unhandledRejection', (err) => {
  console.error('💥 Unhandled rejection:', err)
  process.exit(1)
})

start()
