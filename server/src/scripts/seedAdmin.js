// Creates the first admin account (there's no public signup — on purpose).
//   npm run seed:admin            → create admin if it doesn't exist
//   npm run seed:admin -- --reset → reset that admin's password to ADMIN_PASSWORD
import { env } from '../config/env.js'
import { connectDB, disconnectDB } from '../config/db.js'
import { Admin } from '../models/Admin.js'

const { ADMIN_NAME = 'ScaleCraft Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
const reset = process.argv.includes('--reset')

const run = async () => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first')
  }
  if (ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters')

  await connectDB()
  const email = ADMIN_EMAIL.toLowerCase().trim()
  const existing = await Admin.findOne({ email })

  if (existing && !reset) {
    console.log(`ℹ️  Admin ${email} already exists. Use "npm run seed:admin -- --reset" to reset the password.`)
  } else if (existing && reset) {
    existing.password = ADMIN_PASSWORD // pre-save hook hashes it; old sessions get logged out
    await existing.save()
    console.log(`🔑 Password reset for ${email}`)
  } else {
    await Admin.create({ name: ADMIN_NAME, email, password: ADMIN_PASSWORD, role: 'superadmin' })
    console.log(`✅ Admin created: ${email} (superadmin)`)
  }
  console.log(`   Environment: ${env.NODE_ENV}`)
}

run()
  .catch((err) => {
    console.error('❌ Seed failed:', err.message)
    process.exitCode = 1
  })
  .finally(() => disconnectDB())
