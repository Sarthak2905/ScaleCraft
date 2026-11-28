# Deploying ScaleCraft on Render (+ MongoDB Atlas)

Both the website and the API run on Render, created together from `render.yaml` (a **Blueprint**). Free plans are enough. Time: about 30 minutes.

```
Visitor ──► https://scalecraft-site.onrender.com        Render STATIC SITE (React build on a CDN, never sleeps)
              │
              ├── /, /about, /admin …  → index.html + /assets/*
              └── /api/*  ──rewrite──►  https://scalecraft-api.onrender.com/api/*     Render WEB SERVICE (Express)
                                              │
                                              ├── MongoDB Atlas  (database)
                                              ├── Cloudinary     (images)
                                              └── Gmail SMTP     (emails)
```

### Why two services, and why the `/api` rewrite?
- **Static Site** for the frontend: served from Render's CDN and **doesn't sleep**, so the page always opens fast, even when the free API is asleep.
- **The rewrite matters a lot here.** `onrender.com` is a *public suffix* (like `github.io`), so browsers treat `scalecraft-site.onrender.com` and `scalecraft-api.onrender.com` as **two different websites**. If the site called the API directly, the login cookie would be *third-party* and Safari/Brave would block it, breaking admin login. With the rewrite, the browser only talks to the site's domain: first-party cookie, `SameSite=Lax`, no CORS.

---

## 0. Push the code to GitHub

```bash
git add .
git commit -m "ScaleCraft full-stack MERN"
git push
```
On GitHub, check that **no `.env` file** was uploaded. If one was, delete it from the repo and **change every password/secret in it**.

---

## 1. MongoDB Atlas (database)

1. https://cloud.mongodb.com → **Create** → **M0 Free** → provider AWS, region **Mumbai (ap-south-1)** → name `scalecraft`.
2. **Database Access** → Add user → username `scalecraft_app` → **Autogenerate Secure Password** → copy it → role *Read and write to any database*.
3. **Network Access** → Add IP → **Allow access from anywhere** (`0.0.0.0/0`). Render's free plan has no fixed IP; the strong password protects the database.
4. **Database** → **Connect** → **Drivers** → copy the string, replace `<password>`, and add the database name before `?`:
   ```
   mongodb+srv://scalecraft_app:PASSWORD@scalecraft.abc12.mongodb.net/scalecraft?retryWrites=true&w=majority
   ```

### Seed the production database (from your computer)
1. In `server/.env`, **temporarily** set:
   ```
   MONGO_URI=<the Atlas string>
   ADMIN_EMAIL=<your real email>
   ADMIN_PASSWORD=<strong password: 12+ chars, letters + numbers>
   ```
2. `cd server` → `npm run seed` → `✅ Admin created` and `✅ … inserted`.
3. **Change `MONGO_URI` back** to your local database, so development never touches the live site.

---

## 2. Create both services with the Blueprint

1. https://dashboard.render.com → **New** → **Blueprint** → connect GitHub → choose the repo.
2. Render shows the two services from `render.yaml`: **scalecraft-api** and **scalecraft-site**.
3. Fill in the values it asks for (`sync: false`):

| Key | Value |
|---|---|
| `MONGO_URI` | Atlas string from step 1 |
| `CLIENT_URL` | `https://scalecraft-site.onrender.com` (the site's URL; adjust in step 3 if Render picks another) |
| `SMTP_USER` / `SMTP_PASS` | Gmail address + 16-char **App Password** (see PHASE-5.md) |
| `MAIL_FROM` | `ScaleCraft <you@gmail.com>` |
| `NOTIFY_EMAIL` | where new-lead alerts go |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Cloudinary dashboard (see PHASE-8.md) |

   `JWT_SECRET` is generated automatically. `NODE_ENV`, `TRUST_PROXY`, `SMTP_HOST` etc. are pre-filled.
4. **Apply**. Wait until both show **Live** (API 3–5 min, site 1–2 min).

---

## 3. Check the two URLs (important)

Render normally gives `https://scalecraft-api.onrender.com` and `https://scalecraft-site.onrender.com`. **If a name was taken, it adds a suffix** (e.g. `scalecraft-api-k3x9.onrender.com`). Check both on the dashboard:

| If… | Do this |
|---|---|
| The **API** URL is different | Edit `render.yaml` → `routes` → `destination` to the real API URL → commit + push. (The Blueprint syncs routes from the file, so edit the file, not just the dashboard.) |
| The **site** URL is different | API service → **Environment** → `CLIENT_URL` = the real site URL (exact, `https://`, no trailing slash) → Save |

Then test:
- `https://<api-url>/api/health` → `"db":"connected"` ✅ (API works)
- `https://<site-url>/api/health` → the **same JSON** ✅ (rewrite works). If you get the React page instead, the `destination` is wrong.

**API logs** (service → Logs) should show `✅ MongoDB connected`, `✅ SMTP ready`, `🚀 API running … (production)`.

---

## 4. Check the visitor-IP setting

Open `https://<site-url>/api/health` and compare `clientIp` with your IP on https://whatismyipaddress.com.

- Same → ✅ done.
- Different (a Render/Cloudflare/AWS address) → API → Environment → `TRUST_PROXY` = `3` → Save → check again.

**Why:** rate limits (login 10 tries, contact form 5/hour, 300 requests/15 min) work per visitor IP. With the wrong value, all visitors would share one limit and real people would get blocked.

---

## 5. Test the live site

| Check | Expected |
|---|---|
| Open the site, click every page, **refresh on `/projects`** | Everything loads; refresh doesn't 404 (SPA fallback rule) |
| On your phone | Layout OK; Contact phone/WhatsApp links open the apps |
| `/admin` → log in with the seeded admin | Dashboard; refresh keeps you logged in |
| Same on an **iPhone (Safari)** | Login works (that's what the rewrite is for) |
| Site Settings → real email/phone/Baramati address → Save | Footer and Contact page update |
| Upload a team photo | Shows on About; in Cloudinary under `scalecraft/team` |
| Send the contact form (wait a few seconds before sending) | Success screen; alert email to `NOTIFY_EMAIL`; auto-reply to the visitor |
| Admin → Inquiries | The lead is there, unread |

---

## 6. Custom domain (optional)

1. **Site** service → **Settings → Custom Domains** → add `scalecraft.in` and `www.scalecraft.in` → add the DNS records Render shows at your registrar. Render issues HTTPS automatically.
2. API → `CLIENT_URL` → add both: `https://scalecraft-site.onrender.com,https://scalecraft.in,https://www.scalecraft.in`
3. Admin → Site Settings → SEO → mention your city ("Web development agency in Baramati & Pune").

The API doesn't need its own custom domain: visitors only ever see the site's domain.

---

## Free-plan behaviour

| Service | What happens | What it means |
|---|---|---|
| **Static Site** | Doesn't sleep | Pages and images always load fast |
| **API (free web service)** | Sleeps after ~15 min without traffic; waking takes ~30–60 s | First visitor after a quiet period: page appears within 4 s with default text + loading cards, then content fills in. The very first API call may time out once while waking; sections show **Try again**, and React Query retries automatically. |
| Rewrite hop | `/api` goes site → API | Adds some latency per API call. Fine for this site; React Query caching hides most of it |
| Atlas M0 | 512 MB | Plenty for content + thousands of leads |
| Cloudinary free | 25 credits/month | Plenty for an agency site |
| Gmail SMTP | ~500 emails/day | Fine; switch to Brevo/Zoho by changing `SMTP_*` only |

**To avoid the sleep:** upgrade the API to Render **Starter** (always on, paid), or use a free uptime monitor (e.g. UptimeRobot) to ping `https://<api-url>/api/health` every 10 min. One always-on service fits within Render's monthly free instance hours, but check Render's current free-plan terms first.

---

## Without the Blueprint (manual setup)
If you'd rather click through the dashboard:
1. **New → Web Service** → repo → Root Directory `server`, Build `npm ci`, Start `npm start`, Health Check Path `/api/health`, add every env var from `render.yaml` (generate a `JWT_SECRET` with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
2. **New → Static Site** → repo → Root Directory `client`, Build `npm ci && npm run build`, Publish Directory `dist`.
3. Static Site → **Redirects/Rewrites**, in this order:
   | Source | Destination | Action |
   |---|---|---|
   | `/api/*` | `https://<api-url>/api/*` | Rewrite |
   | `/*` | `/index.html` | Rewrite |
4. Static Site → **Headers**: copy the ones from `render.yaml` (at least `Cache-Control` for `/assets/*`).
5. Continue from step 3 above.

---

## Updating later
`git push` → both services redeploy automatically. Content changes need no deploy: use the admin panel.

## Troubleshooting

| Symptom | Cause → fix |
|---|---|
| API log: `❌ Missing required env vars` | Add them in API → Environment |
| API log: `❌ Production config problems: CLIENT_URL still points to localhost` | Set `CLIENT_URL` to the site URL |
| API log: `MongoServerSelectionError` / timeout | Atlas Network Access needs `0.0.0.0/0`; URL-encode `@ # /` in the password |
| `<site-url>/api/health` shows the React page | Rewrite `destination` is wrong, or the `/*` rule is above `/api/*`; `/api/*` must be first |
| Site build fails | Site → Logs; usually `npm ci` needs `client/package-lock.json` committed |
| Login → "Request blocked: unknown origin" | `CLIENT_URL` doesn't exactly match the site URL (https, no trailing slash) |
| Admin login fails only in Safari/Brave | `VITE_API_URL` is set on the site, so it calls the API directly (third-party cookie). Remove it → Manual Deploy → **Clear build cache & deploy** |
| Uploads: "Image uploads are not configured" | Add `CLOUDINARY_*` to the API service |
| No emails | API log `⚠️ SMTP login failed` → use a Gmail **App Password** |
| Everyone gets "Too many requests" | `TRUST_PROXY` too low → step 4 |
| A section says "Couldn't load" right after a quiet period | API was waking up → click **Try again** |
