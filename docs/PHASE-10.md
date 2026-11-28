# Phase 10 — Production Hardening & Deployment

> **Update: hosting moved to Render only.** The frontend is now a **Render Static Site** instead of Vercel. Everything below still applies; where it says *Vercel rewrite* / `vercel.json`, read *Render static-site rewrite* / the `routes` and `headers` in **`render.yaml`**. See [DEPLOYMENT.md](./DEPLOYMENT.md).

## Goal
Make the app safe and fast in production, and deployable in under an hour. The step-by-step guide is **[DEPLOYMENT.md](./DEPLOYMENT.md)**; this file explains *what changed and why*.

## 1. The big decision: one domain via a Vercel rewrite

`client/vercel.json`:
```json
{ "source": "/api/:path*", "destination": "https://<render-service>.onrender.com/api/:path*" }
```
The browser only talks to `scalecraft.vercel.app`; Vercel forwards `/api/*` to Render behind the scenes.

| Without rewrite (2 domains) | With rewrite (1 domain) ✅ |
|---|---|
| Login cookie is **third-party** → Safari, Brave, Chrome tracking protection may block it → admin login silently fails | First-party cookie, works everywhere |
| Needs `SameSite=None` | `SameSite=Lax` (safer: never sent on requests started by other sites) |
| CORS preflight on every write | No CORS at all |
| `VITE_API_URL` must be set | Nothing to configure |

So the cookie is now `SameSite=Lax` by default. `COOKIE_SAME_SITE=none` exists only for a split-domain setup.

## 2. Security hardening

| Threat | Protection | Where |
|---|---|---|
| **CSRF**: another site makes your logged-in browser POST to the API | ① `SameSite=Lax` cookie ② `originGuard`: POST/PUT/PATCH/DELETE with a foreign `Origin` → 403 ③ JSON-only body parser (removed `urlencoded`, so plain HTML forms can't submit) | `middleware/originGuard.js`, `app.js` |
| Reading our API from other sites | CORS: unknown origins get no `Access-Control-Allow-Origin` → browser hides the response | `app.js` |
| **NoSQL injection** (`{"email":{"$gt":""}}`) | Zod rejects non-strings; Express 5's `simple` query parser has no nested objects (`?category[$ne]=x` is just an unknown param) | validators (tested) |
| Brute force / scraping / floods | Global 300 req/15 min/IP + login 10 fails + contact 5/h + uploads 60/15 min | `middleware/rateLimit.js` |
| Wrong client IP behind proxies (rate limits shared by everyone, or spoofable) | `TRUST_PROXY` setting + `clientIp` in `/api/health` to verify | `app.js`, DEPLOYMENT.md step 4 |
| Deploying with dev settings | Server **refuses to start** in production if `CLIENT_URL` contains localhost or `JWT_SECRET` looks like a placeholder | `config/env.js` (tested) |
| Clickjacking, MIME sniffing, downgrade to http | Helmet (API) + `vercel.json` headers: `X-Frame-Options: DENY`, `nosniff`, HSTS, `Referrer-Policy`, `Permissions-Policy` | `app.js`, `vercel.json` |
| Leaking internals | Stack traces / 500 messages hidden in production (Phase 1); `X-Powered-By` removed | `errorHandler.js`, helmet |
| Secrets in git | `.env` ignored; `render.yaml` uses `sync: false` + generated `JWT_SECRET` | `.gitignore`, `render.yaml` |
| Admin pages in Google | `robots.txt` `Disallow: /admin` + `noindex` meta (Phase 6) | `client/public/robots.txt` |

### Full security summary (all phases)
Passwords bcrypt(12) · JWT in HttpOnly + Secure + SameSite cookie · logout-everywhere on password change · Zod on every input (unknown fields stripped) · Mongoose validation as a second net · role check helper · honeypot + time trap + rate limit on the public form · HTML-escaped emails · upload checks (auth first, 5 MB, magic bytes, no SVG, path-traversal guard, in-use check) · Google-Maps-only iframe · https-only social links · CSRF guard · rate limits · security headers · production config guard.

## 3. Performance

| Change | Effect |
|---|---|
| `compression()` on the API | JSON responses ~70–80% smaller (tested: `Content-Encoding: gzip`) |
| Vendor chunks (`react`, `motion`, `query`, `forms`, `icons`) in `vite.config.js` | Biggest file 582 KB → 166 KB. Libraries rarely change, so returning visitors keep them cached across deploys |
| `Cache-Control: immutable, 1 year` for `/assets/*` | Hashed files are never re-downloaded |
| Admin code lazy-loaded (Phase 6) | Visitors download ~150 KB gzipped total |
| Cloudinary `f_auto,q_auto,w_…` (Phase 8) | Right-sized WebP/AVIF images |
| **4-second cap** on the settings wait | Render free plan wakes in ~50 s; visitors get the page with default text + skeletons instead of a long loader (tested with a 15 s API) |

## 4. Other production details
- **SPA fallback** in `vercel.json`: refreshing `/projects` or `/admin/faqs` serves `index.html` instead of 404 (tested with `vite preview`).
- **Logs**: `morgan('combined')` in production (IP, time, status, size, referrer), and Render's health pings are skipped.
- **Startup warnings** in production when Cloudinary isn't configured.
- **Favicon** (the old one pointed to a missing `/vite.svg`), `theme-color`, Open Graph tags for WhatsApp/LinkedIn link previews, `<noscript>`.
- **`render.yaml`** blueprint: Singapore region, health check, `npm ci`, Node 22, generated JWT secret.
- `engines.node >= 20` in `server/package.json`.

## Files

**Server: new:** `middleware/originGuard.js`
**Server: changed:** `app.js` (trust proxy from env, compression, CORS/CSRF split, JSON-only, prod logging, global limiter), `config/env.js` (prod guard, `TRUST_PROXY`, `COOKIE_SAME_SITE`), `utils/token.js` (cookie options), `middleware/rateLimit.js` (`apiLimiter`), `controllers/health.controller.js` (`clientIp`), `server.js` (prod warnings), `package.json` (compression, engines), `.env.example`
**Client: new:** `vercel.json`, `public/favicon.svg`, `public/robots.txt`
**Client: changed:** `index.html`, `vite.config.js` (chunks), `layouts/PublicLayout.jsx` (4 s cap), `.env.example`
**Root: new:** `render.yaml`, `docs/DEPLOYMENT.md`

## What I tested
- CSRF: login POST with `Origin: https://evil.com` → 403; from our site → 200; same-host through the rewrite → 200
- A plain form POST (urlencoded) can't log in; `{"$gt":""}` bodies → 400
- `Content-Encoding: gzip`, HSTS, nosniff, frame options, rate-limit headers present
- `clientIp` resolves from `X-Forwarded-For` with `trust proxy`
- Production guard stops startup with a localhost `CLIENT_URL` / placeholder secret
- **Full production run**: `NODE_ENV=production` server + built client via `vite preview` with the `/api` proxy: deep-link refresh, no dev badge/devtools, login cookie `HttpOnly; Secure; SameSite=Lax`, admin create, JSON 404, uploads disabled without Cloudinary
- Slow API (15 s): page visible at ~6 s with skeletons

**Not tested here** (no internet access to these services from my workspace): the actual Atlas, Render, Vercel, Cloudinary and Gmail connections. DEPLOYMENT.md step 5 is that checklist.

## Ideas after launch
- Automated tests (Vitest + Supertest + `mongodb-memory-server`) and a GitHub Actions workflow
- Content-Security-Policy header
- Google Analytics / Plausible
- Inquiry export to CSV
- `sitemap.xml` once you have the final domain
