# ScaleCraft — Full-Stack Agency Website (MERN)

A production-ready website + admin panel for **ScaleCraft Solutions**, a software agency. Visitors browse services and projects and send inquiries; the team manages every piece of content and every lead from a secure dashboard. No code changes needed to update the site.

**Stack:** MongoDB · Express 5 · React 18 · Node.js · Vite · Tailwind CSS · React Query · React Hook Form + Zod · Framer Motion · Cloudinary · Nodemailer
**Hosting:** Render (Static Site for the frontend + Web Service for the API) · MongoDB Atlas (database)

---

## Features

**Public website**
- Home, About, Services, Projects (category filters), Clients/Case Studies, Contact, 404
- All content loaded from the API with skeleton loading, error + retry, and empty states
- Contact form: client + server validation, spam protection (honeypot, time trap, rate limit), email alert to the team + auto-reply to the visitor
- Tap-to-call, WhatsApp chat, Google Map, social links: all from admin settings
- Optimized images (Cloudinary auto-format/size), lazy-loaded admin code, cached vendor chunks

**Admin panel** (`/admin`)
- Secure login (JWT in HttpOnly cookie, bcrypt, rate-limited), session-expiry handling, change password
- **Dashboard:** unread leads, last 7 days, conversion, lead pipeline, content overview
- **Lead inbox:** status pipeline (new → contacted → in progress → won/lost/spam), search, filters, pagination, internal notes, reply by email/call/WhatsApp
- **CMS for 7 content types** (services, projects, team, testimonials, clients, case studies, FAQs): create/edit/delete, drafts, drag-and-drop ordering, featured projects, search. One config-driven UI for all of them
- **Image uploads:** drag & drop, progress, Cloudinary storage, automatic cleanup of replaced/unused images
- **Site settings:** brand, contact details, socials, hero text, stats, About story, SEO
- Responsive (phone drawer menu), keyboard-accessible, toast notifications

**Security**
bcrypt · HttpOnly/Secure/SameSite cookies · CSRF origin guard · Zod validation on every input · NoSQL-injection safe · rate limiting · Helmet + security headers · upload checks (type, size, magic bytes, no SVG) · HTML-escaped emails · production config guard. Details: [docs/PHASE-10.md](docs/PHASE-10.md)

---

## Architecture

```
scalecraft/
├── client/                    React (Vite) → Render Static Site
│   ├── src/
│   │   ├── api/               Plain API-call functions (Axios)
│   │   ├── hooks/             React Query hooks: useContent, useCms, useAuth, useSettings…
│   │   ├── layouts/           PublicLayout (navbar/footer), AdminLayout (sidebar)
│   │   ├── pages/             Public pages + pages/admin/* (lazy-loaded)
│   │   ├── components/
│   │   │   ├── ui/            QueryState, Skeleton, Avatar, ProjectImage
│   │   │   └── admin/         ProtectedRoute, SlideOver, ConfirmDialog,
│   │   │                      cms/ (generic ResourcePage + ResourceForm), fields/ (widgets, uploader)
│   │   └── lib/               api client, cmsConfig (content types), validation, formatting
├── server/                    Express API → Render Web Service
│   └── src/
│       ├── config/            env (validated), db
│       ├── models/            Admin, Inquiry, Settings + 7 content models
│       ├── controllers/       incl. crud.factory.js (generic CRUD for all content)
│       ├── routes/            incl. crud.factory.js (generic routers)
│       ├── middleware/        auth, validate (Zod), rateLimit, upload, originGuard, errors
│       ├── validators/        Zod schemas
│       ├── utils/             storage (Cloudinary/local), mailer, email templates, tokens
│       └── scripts/           seedAdmin, seedContent
├── docs/                      PHASE-1…10 explainers, DEPLOYMENT.md, api-tests.http
└── render.yaml                Render blueprint: both services, /api rewrite, SPA fallback, headers
```

**Request flow:** `React page → React Query hook → Axios (/api) → Render static-site rewrite → Express → middleware (rate limit → auth → Zod) → controller → Mongoose → MongoDB`

---

## Run locally

Requirements: **Node 20+**, **MongoDB** (local or a free Atlas cluster).

```bash
npm run install:all                  # root + server + client
cp server/.env.example server/.env   # set MONGO_URI and JWT_SECRET (see comments inside)
npm run seed --prefix server         # admin account + starter content
npm run dev                          # API :5000 + website :5173
```

- Website: http://localhost:5173
- Admin: http://localhost:5173/admin (log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`)

Email and Cloudinary are optional in development: emails print to the terminal, images save to `server/uploads/`.

## Deploy

Step-by-step guide: **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** (Atlas → Render Blueprint, ~30 min, free plans).

---

## API reference

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | API + database status (200 if DB connected, 503 if not) |
| POST | `/api/auth/login` | Admin login → sets HttpOnly `sc_token` cookie |
| POST | `/api/auth/logout` | Clears the cookie |
| GET | `/api/auth/me` | 🔒 Current admin |
| PATCH | `/api/auth/change-password` | 🔒 Change password (logs out other sessions) |


**Content resources** — `services`, `projects`, `team`, `testimonials`, `clients`, `case-studies`, `faqs` — all share the same routes:

| Method | Route | Description |
|---|---|---|
| GET | `/api/<resource>` | Published items, sorted by `order` |
| GET | `/api/<resource>/:idOrSlug` | One published item (slug works for services & projects) |
| GET | `/api/<resource>/admin/all?search=&published=` | 🔒 All items incl. drafts |
| GET | `/api/<resource>/admin/:id` | 🔒 One item (incl. draft) |
| POST | `/api/<resource>` | 🔒 Create |
| PATCH | `/api/<resource>/:id` | 🔒 Update (send only changed fields) |
| DELETE | `/api/<resource>/:id` | 🔒 Delete |
| PATCH | `/api/<resource>/admin/reorder` | 🔒 `{ ids: [...] }` → saves display order |

Projects extras: `GET /api/projects?category=&featured=true`, `GET /api/projects/categories`.

**Inquiries (lead inbox)**

| Method | Route | Description |
|---|---|---|
| POST | `/api/inquiries` | Contact form (validated, rate-limited 5/h, bot traps, email alerts) |
| GET | `/api/inquiries?status=&search=&unread=&page=&limit=` | 🔒 Inbox, newest first, spam hidden by default |
| GET | `/api/inquiries/stats` | 🔒 Totals, unread, last 7 days, count per status |
| GET | `/api/inquiries/:id` | 🔒 One inquiry (marks read) |
| PATCH | `/api/inquiries/:id` | 🔒 `{ status }` |
| PATCH | `/api/inquiries/:id/unread` | 🔒 Mark unread |
| POST | `/api/inquiries/:id/notes` | 🔒 `{ text }` internal note |
| DELETE | `/api/inquiries/:id/notes/:noteId` | 🔒 Delete note |
| DELETE | `/api/inquiries/:id` | 🔒 Delete inquiry |

**Uploads**

| Method | Route | Description |
|---|---|---|
| POST | `/api/uploads` | 🔒 multipart `image` (+ `folder`) → `{ url, publicId }`. JPG/PNG/WebP/GIF, max 5 MB, file signature checked |
| DELETE | `/api/uploads` | 🔒 `{ publicId }`. Refused (409) if a content item still uses it |
| GET | `/api/uploads/config` | 🔒 Storage driver (`cloudinary` / `local`), limits |

**Site settings**

| Method | Route | Description |
|---|---|---|
| GET | `/api/settings` | Public. Brand, contact, socials, hero, stats, about story, SEO (created with defaults on first request) |
| PUT | `/api/settings` | 🔒 Save the complete settings object |

🔒 = requires admin login. Try them with `docs/api-tests.http` (VS Code REST Client).

`docs/api-tests.http` has ready-to-send requests for every endpoint (VS Code REST Client).

---

## How it was built

Ten phases, each documented with the *why* behind every file:

| # | Phase | Doc |
|---|---|---|
| 1 | Monorepo, Express app, MongoDB connection, error handling | [PHASE-1](docs/PHASE-1.md) |
| 2 | Admin authentication (JWT cookie, bcrypt, rate limiting) | [PHASE-2](docs/PHASE-2.md) |
| 3 | Content models, CRUD factories, seed scripts | [PHASE-3](docs/PHASE-3.md) |
| 4 | Frontend on the API with React Query | [PHASE-4](docs/PHASE-4.md) |
| 5 | Lead inbox API, spam protection, emails, real contact form | [PHASE-5](docs/PHASE-5.md) |
| 6 | Admin shell: login, protected routes, dashboard | [PHASE-6](docs/PHASE-6.md) |
| 7 | Config-driven CMS + inquiry management | [PHASE-7](docs/PHASE-7.md) |
| 8 | Image uploads (Cloudinary) with cleanup | [PHASE-8](docs/PHASE-8.md) |
| 9 | Site settings | [PHASE-9](docs/PHASE-9.md) |
| 10 | Security hardening, performance, deployment | [PHASE-10](docs/PHASE-10.md) |
