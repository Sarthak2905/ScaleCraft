# Phase 5 — Lead Inbox (Inquiry API + Email + Real Contact Form)

## Goal
The Contact form used to fake a 1.5-second delay and show "Message Sent!". Now every submission is **validated, saved to MongoDB, protected from spam, and emailed** to the ScaleCraft team, with a thank-you email to the visitor. The admin APIs for managing leads are built too; their screens come in Phase 7.

## The full journey of one inquiry

```
Visitor fills the form
  │  react-hook-form + Zod (client)  → instant field errors, no request sent if invalid
  ▼
POST /api/inquiries { name, email, phone, businessType, service, message, website, startedAt }
  ├─ inquiryLimiter        → 5 submissions / IP / hour (rejected 400s don't count) → else 429
  ├─ validate(Zod)         → same rules again on the server (the client can be bypassed) → 400 + details
  └─ createInquiry
       ├─ honeypot "website" filled?   → bot: reply 201 "success", save NOTHING
       ├─ submitted < 3s after opening? → probably a bot: save with status "spam", no emails, reply 201
       ├─ Inquiry.create({...fields, meta: { ip, userAgent, referrer }})
       ├─ res.status(201)              ← visitor sees success NOW
       └─ sendInquiryEmails()          ← runs AFTER responding (fire-and-forget)
            ├─ to NOTIFY_EMAIL: "🆕 New inquiry: Rahul (Small Business)"   replyTo = visitor
            ├─ to visitor:      "We received your message"
            └─ notificationSent = true
```

## Design decisions (and why)

| Decision | Why |
|---|---|
| **Validate on client AND server** | Client = fast feedback. Server = real security (anyone can POST with curl). The rules are kept identical. |
| **Respond first, email after** | SMTP can take 1–5 s or fail. The visitor shouldn't wait for it, and a failed email must never lose a saved lead. |
| **Honeypot field** | A hidden `website` input. Humans never see it; bots fill every field. Zero friction, no CAPTCHA. |
| **Time trap (< 3 s)** | Bots submit instantly. Saved as `spam` instead of dropped, because a false positive must not lose a real lead. |
| **Same success reply for bots** | If bots got an error, their authors would adjust. A fake "success" teaches them nothing. |
| **`replyTo: visitor`** | Hit **Reply** on the alert email in Gmail → you're answering the lead directly. |
| **`escapeHtml()` in email templates** | Visitor text goes into HTML you open. Without escaping, `<img src=x onerror=…>` or fake links could be injected into *your* inbox. Tested. |
| **No SMTP? Print to terminal** | Works in development with zero setup; you see exactly what would be sent. |
| **Status pipeline** | `new → contacted → in-progress → won / lost` (+ `spam`). Spam is hidden from the inbox unless you filter for it. |
| **`readAt`** | Set the first time an admin opens an inquiry, for the "unread" badge in Phase 7. |
| **Visitor can't set `status`** | Zod strips unknown fields, so `{"status":"won"}` from the public form is ignored (tested). |

## Files

**Server: new**

| File | Purpose |
|---|---|
| `models/Inquiry.js` | Fields + `status`, `notes[]` (text, author, date), `readAt`, `meta`, `notificationSent`. Exports `BUSINESS_TYPES`, `INQUIRY_STATUSES`. Indexes for newest-first and by-status listing. |
| `validators/inquiry.validators.js` | `inquiryCreateSchema` (public form), `inquiryStatusSchema`, `inquiryNoteSchema` |
| `controllers/inquiry.controller.js` | `createInquiry` (bot traps + background email), `listInquiries` (filters + pagination), `getInquiryStats`, `getInquiry` (marks read), `updateInquiryStatus`, `markInquiryUnread`, `addInquiryNote`, `deleteInquiryNote`, `deleteInquiry` |
| `routes/inquiry.routes.js` | `POST /` is public; `router.use(protect)` guards everything after it |
| `utils/mailer.js` | Nodemailer transporter, `sendMail()`, `verifyMailer()` (checks the SMTP login at startup) |
| `utils/emailTemplates.js` | `escapeHtml`, admin alert email, visitor auto-reply (HTML + plain text) |

**Server: changed:** `config/env.js` (`env.mail`), `middleware/rateLimit.js` (`inquiryLimiter`), `routes/index.js`, `models/index.js`, `server.js` (calls `verifyMailer()`), `.env.example`, `package.json` (nodemailer)

**Client: new:** `lib/validation.js` (Zod `contactSchema`), `api/inquiry.api.js`
**Client: rewritten:** `pages/Contact.jsx`
- `react-hook-form` + `zodResolver` → errors appear when you leave a field (`mode: 'onTouched'`)
- `useMutation` (React Query) handles pending/success/error
- Server field errors (400 `details`) are mapped onto the matching inputs with `setError`
- Other errors (429 rate limit, offline, 500) show a red banner
- New: **phone** (optional), **service** dropdown (filled from `useServices()`), character counter, "Thanks, {first name}!" success screen
- Accessibility: `<label htmlFor>`, `aria-invalid`, `aria-describedby`, `role="alert"`

## Setting up Gmail (optional, but do it before going live)
1. Turn on **2-Step Verification** for the Google account.
2. Google Account → Security → **App passwords** → create one called "ScaleCraft".
3. In `server/.env`:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=yourname@gmail.com
   SMTP_PASS=abcd efgh ijkl mnop      # the 16-char app password, NOT your normal password
   MAIL_FROM=ScaleCraft <yourname@gmail.com>
   NOTIFY_EMAIL=yourname@gmail.com
   ```
4. Restart the server → `✅ SMTP ready (smtp.gmail.com as yourname@gmail.com)`.
   If you see `⚠️ SMTP login failed`, the app password is wrong; inquiries still save.

Gmail allows ~500 emails/day, plenty for an agency site. Later you can switch to Zoho/Brevo by changing only these variables.

## How to test Phase 5

1. `cd server && npm install` (nodemailer), then `cd ../client && npm install` (react-hook-form, zod, @hookform/resolvers)
2. Add the email block from `.env.example` to `server/.env`. You can leave `SMTP_*` empty for now.
3. `npm run dev`

| Test | Expected |
|---|---|
| Server terminal on start | `ℹ️ SMTP not configured…` (or `✅ SMTP ready`) |
| /contact → click **Send** with an empty form | Red errors under Name, Email, Business Type, Message; no network request |
| Fill a field correctly | Its error disappears |
| Service dropdown | Lists your 6 services from the DB |
| Fill everything, wait a few seconds, Send | Spinner → "Thanks, {name}!" |
| Server terminal | Two `📧` blocks (admin alert + auto-reply) if SMTP is empty; real emails if configured |
| Compass → `inquiries` | Your inquiry with `status: "new"`, `meta.ip`, `notificationSent: true` |
| Send 5 more quickly | 6th shows a red banner: "Too many messages sent…" (restart the server to reset) |
| `docs/api-tests.http` → Phase 5 block (log in first) | List, stats, status change, note, unread, delete all work |
| With Gmail configured: reply to the alert email | The reply goes to the visitor's address |

> ⚠️ The contact details on the right (email/phone/San Francisco) are still the template's placeholders. They become admin-editable in Phase 9.
