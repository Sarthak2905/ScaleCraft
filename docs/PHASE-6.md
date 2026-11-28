# Phase 6 — Admin Dashboard Shell

## Goal
A real admin area at `/admin`: login page, protected routes, a sidebar layout (drawer on mobile), a dashboard with live lead stats, and a working account page. Content and inbox screens are placeholders here; they get built in Phase 7.

Frontend only. The backend already had everything (Phases 2–5).

## Route map

```
/                 PublicLayout ─┬─ Home, About, Services, Projects, Clients, Contact
                                └─ *  → NotFound (404)
/admin/login      Login (standalone page)
/admin            ProtectedRoute ── AdminLayout ─┬─ (index) Dashboard
                                                 ├─ account   → Account (change password)
                                                 ├─ inquiries, inquiries/:id, services, projects, team,
                                                 │  testimonials, clients, case-studies, faqs → ComingSoon (Phase 7)
                                                 └─ settings  → ComingSoon (Phase 9)
```

**Layout routes** (`<Route element={<Layout/>}>` with no path) let many pages share a frame. The layout renders `<Outlet />` where the child page goes. The public site and the admin get completely different frames without repeating Navbar/Sidebar code.

## How auth works on the frontend

There's no `AuthContext`. The logged-in admin lives in the **React Query cache** under `['auth','me']`:

| Value | Meaning |
|---|---|
| `undefined` (pending) | Still asking the server → spinner |
| `null` | Logged out (`/auth/me` returned 401, which `fetchMe` turns into `null`) |
| `{ name, email, role… }` | Logged in |

```
Visit /admin/account
  └─ ProtectedRoute → useMe() → GET /api/auth/me (cookie sent automatically)
        ├─ pending → "Checking your session…"
        ├─ server down → error + Retry (doesn't wrongly kick you to login)
        ├─ null → <Navigate to="/admin/login" state={{ from: '/admin/account' }} />
        └─ admin → <Outlet /> → AdminLayout → Account
Login succeeds
  └─ useLogin: setQueryData(['auth','me'], admin) → navigate(from) → back to /admin/account
```

> **Interview point:** `ProtectedRoute` only hides UI. Real security is the server's `protect` middleware. Someone who hacks the React code still gets 401 from every admin API.

### Session expiry
If the cookie expires or the password is changed on another device while you're working:
1. Any admin request gets **401**.
2. The **Axios response interceptor** (`lib/api.js`) calls the handler registered by `useSessionExpiryHandler()`.
3. The handler sets a `sessionStorage` flag and clears the admin cache (`me = null`).
4. `ProtectedRoute` re-renders → redirects to login → "Your session expired. Please sign in again."

**Why `setUnauthorizedHandler` instead of importing `queryClient` into `api.js`?** It avoids a circular import, and keeps `api.js` free of React.

### Logout
`useLogout` → `POST /auth/logout` (server clears the cookie) → `removeQueries(['admin'])` + `me = null`. Every admin query key starts with `'admin'`, so one call wipes all private data from memory, while the public content cache stays.

## Performance: lazy-loaded admin
```js
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
```
Vite splits admin code into separate files (`Dashboard-xxxx.js`, `AdminLayout-xxxx.js`…) that download **only when someone opens /admin**. Website visitors never download admin code.

### Bug found and fixed while testing
On mobile, tapping a menu item left the drawer stuck open over the page. Cause: the only `<Suspense>` was at the top of the app, so when a lazy page loaded for the first time, React hid the *entire* layout mid-way through the drawer's closing animation, and the animation never finished.
**Fix:** a second `<Suspense>` inside `AdminLayout` around `<Outlet />`. Now only the content area shows a spinner, and the sidebar stays put. Better UX as well.

### Second bug: React StrictMode
The "session expired" message never appeared. The login page read **and deleted** the flag inside a `useState` initializer, and StrictMode runs initializers **twice** in development: the first run deleted the flag, so the second saw nothing.
**Fix:** read in the initializer, delete in `useEffect`. Rule of thumb: initializers must have no side effects.

## Dashboard

| Section | Data source |
|---|---|
| 4 stat cards (unread, last 7 days, total, won + conversion %) | `GET /api/inquiries/stats`, polled every 60 s |
| Latest inquiries (5) with unread dot + status badge | `GET /api/inquiries?limit=5` |
| Lead pipeline bar + counts (clickable) | same stats call |
| Website content counts + drafts | 7 × `GET /api/<resource>/admin/all` via `useQueries` (in parallel) |

The sidebar's **Inquiries** badge uses the same stats query; React Query shares it, so it isn't requested twice.

## Other details
- `<meta name="robots" content="noindex">` added only while in the admin, so Google won't index it.
- Login: show/hide password, autofocus, `autocomplete="username"`/`current-password` (password managers work), redirect if already logged in.
- Account: profile + change password (confirm field, same rules as the server). Other devices get logged out; this one stays in.
- Public **404 page** for unknown URLs.
- The first-visit loading screen moved into `PublicLayout`, so it no longer shows when opening `/admin`.

## Files

**New:**
`layouts/PublicLayout.jsx`, `layouts/AdminLayout.jsx`,
`components/admin/ProtectedRoute.jsx`, `components/admin/PageHeader.jsx`,
`pages/admin/Login.jsx`, `pages/admin/Dashboard.jsx`, `pages/admin/Account.jsx`, `pages/admin/ComingSoon.jsx`, `pages/NotFound.jsx`,
`api/auth.api.js`, `api/admin.api.js`, `hooks/useAuth.js`, `hooks/useAdmin.js`, `lib/format.js` (timeAgo, dates, status colors)

**Changed:** `App.jsx` (nested + lazy routes), `lib/api.js` (401 interceptor)

## How to test Phase 6

No new packages. `npm run dev`, then:

| Test | Expected |
|---|---|
| Open http://localhost:5173/admin/account while logged out | Redirects to `/admin/login` |
| Submit empty / wrong password | Field errors / "Invalid email or password" |
| Correct login | Lands back on **/admin/account** (where you were going) |
| Dashboard | Greeting, 4 stat cards, latest inquiries, pipeline, content counts |
| Submit the public contact form in another tab, wait ≤ 60 s | Unread badge + dashboard update by themselves |
| Refresh the page | Still logged in (cookie) |
| Visit `/admin/login` while logged in | Sends you to `/admin` |
| Sidebar links | Inquiries/Services/etc. show "Coming in Phase 7" |
| My Account → change password (mismatch, then valid) | "Passwords don't match", then "Password changed." |
| DevTools → Application → Cookies → delete `sc_token`, wait 30 s, click Dashboard | Login page with "Your session expired" |
| Logout button (bottom of sidebar) | Back to login; `/admin` now redirects to login |
| Phone width (DevTools device mode) | ☰ opens drawer; tapping a link navigates and closes it |
| DevTools → Network → JS while on the public site | No `Dashboard-*.js` / `AdminLayout-*.js` loaded until you visit /admin |
| http://localhost:5173/anything | 404 page |
