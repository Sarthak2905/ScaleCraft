// HTML + plain-text emails for inquiries.
// SECURITY: everything typed by a visitor goes through escapeHtml() before entering HTML,
// otherwise someone could inject links/scripts into the email YOU open.
import { env } from '../config/env.js'

export const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const row = (label, value) =>
  value
    ? `<tr><td style="padding:6px 12px 6px 0;color:#64748b;font-size:13px;vertical-align:top;white-space:nowrap">${label}</td>
       <td style="padding:6px 0;font-size:14px;color:#0f172a">${escapeHtml(value)}</td></tr>`
    : ''

const layout = (title, body) => `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Inter,Segoe UI,Arial,sans-serif">
  <div style="max-width:560px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:linear-gradient(90deg,#4f46e5,#9333ea);padding:18px 24px;color:#fff;font-weight:700;font-size:18px">ScaleCraft</div>
    <div style="padding:24px">
      <h2 style="margin:0 0 16px;font-size:18px;color:#0f172a">${title}</h2>
      ${body}
    </div>
  </div></body></html>`

// 1) To the ScaleCraft team: "you have a new lead"
export const newInquiryAdminEmail = (inq) => {
  const adminLink = `${env.CLIENT_URL[0]}/admin/inquiries/${inq._id}` // admin page arrives in Phase 7
  const html = layout(
    `New inquiry from ${escapeHtml(inq.name)}`,
    `<table style="border-collapse:collapse;margin-bottom:16px">
      ${row('Name', inq.name)}${row('Email', inq.email)}${row('Phone', inq.phone)}
      ${row('Business', inq.businessType)}${row('Service', inq.service)}
    </table>
    <div style="background:#f8fafc;border-left:3px solid #4f46e5;padding:12px 16px;font-size:14px;color:#334155;white-space:pre-wrap">${escapeHtml(inq.message)}</div>
    <p style="margin:20px 0 0;font-size:13px;color:#64748b">Reply to this email to answer ${escapeHtml(inq.name)} directly.
    <br/><a href="${adminLink}" style="color:#4f46e5">Open in admin inbox →</a></p>`
  )
  const text = [
    `New inquiry from ${inq.name}`,
    `Email: ${inq.email}`,
    inq.phone ? `Phone: ${inq.phone}` : null,
    `Business: ${inq.businessType}`,
    inq.service ? `Service: ${inq.service}` : null,
    '',
    inq.message,
    '',
    `Admin: ${adminLink}`,
  ]
    .filter((line) => line !== null) // drop optional lines that are empty
    .join('\n')
  return { subject: `🆕 New inquiry: ${inq.name} (${inq.businessType})`, html, text }
}

// 2) To the visitor: "we got your message"
export const inquiryAutoReplyEmail = (inq) => {
  const first = inq.name.split(' ')[0]
  const html = layout(
    `Thanks, ${escapeHtml(first)}! We've received your message.`,
    `<p style="font-size:14px;color:#334155;line-height:1.6">Our team will review your inquiry and get back to you within <b>24 hours</b> (Mon–Sat).</p>
    <p style="font-size:13px;color:#64748b;margin-bottom:6px">Here's a copy of what you sent:</p>
    <div style="background:#f8fafc;padding:12px 16px;font-size:14px;color:#334155;white-space:pre-wrap;border-radius:8px">${escapeHtml(inq.message)}</div>
    <p style="font-size:14px;color:#334155;margin-top:20px">— Team ScaleCraft</p>`
  )
  const text = `Hi ${first},\n\nThanks for contacting ScaleCraft! We'll get back to you within 24 hours (Mon–Sat).\n\nYour message:\n${inq.message}\n\n— Team ScaleCraft`
  return { subject: 'We received your message — ScaleCraft', html, text }
}
