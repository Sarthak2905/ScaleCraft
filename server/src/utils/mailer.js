// Sends email through SMTP (Gmail, Zoho, Brevo…) using Nodemailer.
// If SMTP isn't configured, emails are PRINTED to the terminal instead — so the contact form
// works in development without any email account.
import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

let transporter = null

const getTransporter = () => {
  if (!env.mail.enabled) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.port === 465, // 465 = SSL; 587 = STARTTLS
      auth: { user: env.mail.user, pass: env.mail.pass },
    })
  }
  return transporter
}

/** sendMail({ to, subject, html, text, replyTo }) → true if sent (or logged in dev) */
export const sendMail = async ({ to, subject, html, text, replyTo }) => {
  const t = getTransporter()

  if (!t) {
    console.log('\n📧 [email not sent: SMTP not configured — printing instead]')
    console.log(`   To: ${to}\n   Subject: ${subject}\n   ${(text || '').split('\n').join('\n   ')}\n`)
    return !env.isProd // in production, "not configured" counts as a failure
  }

  await t.sendMail({ from: env.mail.from, to, subject, html, text, replyTo })
  return true
}

// Run once at startup: tells you immediately if the SMTP password is wrong
export const verifyMailer = async () => {
  const t = getTransporter()
  if (!t) {
    console.log('ℹ️  SMTP not configured — emails will be printed to this terminal')
    return
  }
  try {
    await t.verify()
    console.log(`✅ SMTP ready (${env.mail.host} as ${env.mail.user})`)
  } catch (err) {
    console.error(`⚠️  SMTP login failed: ${err.message}  → inquiries still save, but emails won't send`)
  }
}
