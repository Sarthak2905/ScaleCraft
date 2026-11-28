# Phase 1 — Architecture & Server Setup

## Goal
Turn the frontend-only ScaleCraft site into a **monorepo** with a working Express + MongoDB backend that the React app can talk to. No features yet, just a solid foundation every later phase builds on.

## Why a monorepo (`client/` + `server/`)?
- One Git repo, one place to clone, and frontend + backend changes go in the same commit.
- They're still **independent apps**, each with its own `package.json`. That matters at deploy time: Vercel builds `client/`, Render runs `server/`.
- The root `package.json` only holds convenience scripts (`npm run dev` starts both via `concurrently`).

## How a request flows

```
Browser (localhost:5173)
   │  axios GET /api/health
   ▼
Vite dev server ── proxy ──►  Express (localhost:5000)
                                 │
                                 ├─ helmet       (security headers)
                                 ├─ cors         (only CLIENT_URL may call, with cookies)
                                 ├─ express.json (parse body)
                                 ├─ cookieParser (read JWT cookie, Phase 2)
                                 ├─ morgan       (log requests in dev)
                                 ├─ /api → routes/index.js → health.routes.js → health.controller.js
                                 ├─ notFound     (no route matched → 404)
                                 └─ errorHandler (every error → clean JSON)
```

**Why the Vite proxy?** In dev the browser only ever talks to `localhost:5173`, so there are no CORS problems and the HttpOnly auth cookie (Phase 2) behaves exactly like it will in production. In production, `VITE_API_URL` points Axios straight at Render instead.

## Server files, one by one

| File | What it does | Why it's separate |
|---|---|---|
| `server/src/server.js` | Entry point. Connects to MongoDB **first**, then calls `app.listen`. Handles Ctrl+C / Render shutdown gracefully. | If the DB is down, the server refuses to start rather than serving half-broken responses. |
| `server/src/app.js` | Builds the Express app: middleware in order → routes → 404 → error handler. Doesn't listen or connect. | You can import `app` in tests (Supertest) without opening a port or a DB. |
| `server/src/config/env.js` | Loads `.env`, checks the required vars exist, exports one `env` object. | A missing `MONGO_URI` fails immediately with a clear message, not as a confusing crash later. Everyone imports `env`, nobody touches `process.env`. |
| `server/src/config/db.js` | `connectDB()` / `disconnectDB()` with Mongoose; logs disconnects/reconnects. | Keeps the DB connection in one place. |
| `server/src/routes/index.js` | Mounts every feature router under `/api`. Later phases just add a line here. | `app.js` never grows as features are added. |
| `server/src/routes/health.routes.js` | Maps `GET /` (i.e. `/api/health`) to the controller. | Routes = *which URL*; controllers = *what happens*. |
| `server/src/controllers/health.controller.js` | Returns API status + DB state. 200 if connected, 503 if not. | Render will ping this to know the service is healthy. |
| `server/src/utils/ApiError.js` | `throw new ApiError(404, 'Not found')` from anywhere. | Controllers stay clean: throw, don't hand-write error JSON. |
| `server/src/middleware/notFound.js` | Catches unmatched URLs → 404 ApiError. | Unknown routes get JSON, not Express's HTML page. |
| `server/src/middleware/errorHandler.js` | Converts every error into `{ success:false, message, details? }`. Translates Mongoose `CastError` (bad id → 400), `ValidationError` (→ 400 with per-field details), duplicate key (→ 409), bad JSON (→ 400). Hides stack traces in production. | One consistent error shape the React app can rely on. |

> **Express 5 note:** In Express 4 you had to wrap async handlers (`asyncHandler`) or errors would hang the request. Express 5 forwards rejected promises to `errorHandler` automatically, so we just write `async (req, res) => {...}` and `throw`.

## Client changes

| File | Change |
|---|---|
| `client/vite.config.js` | Added `server.proxy` for `/api` → `localhost:5000`. |
| `client/src/lib/api.js` | Shared Axios instance (`baseURL` from `VITE_API_URL` or `/api`, `withCredentials: true`) + `getErrorMessage()` helper + `checkHealth()`. All future API calls go through this. |
| `client/src/components/DevApiStatus.jsx` | Small pill in the bottom-left showing API/DB status. Only renders when `import.meta.env.DEV` is true, so it's stripped from production builds. |
| `client/src/App.jsx` | Renders `<DevApiStatus />` in dev. Nothing else touched. |
| `client/.env.example` | Documents `VITE_API_URL` for production. |

The rest of your frontend (pages, components, `data/`) is unchanged. Phase 4 swaps `data/*.js` for API calls.

## How to test Phase 1

1. `npm run install:all`
2. `cp server/.env.example server/.env` and set `MONGO_URI` (local Mongo or Atlas).
3. `npm run dev`

| Test | Expected |
|---|---|
| Terminal | `✅ MongoDB connected: …` then `🚀 API running on http://localhost:5000` |
| Open http://localhost:5000/api/health | `{"success":true,"db":"connected",…}` |
| Open http://localhost:5173/api/health | Same JSON (proves the Vite proxy works) |
| Open http://localhost:5173 | Site looks exactly as before, plus a **green** "API ✓ DB: connected" pill bottom-left |
| Open http://localhost:5000/api/anything | `404` JSON: `Route not found: GET /api/anything` |
| Stop MongoDB, restart server | `❌ Failed to start server: connect ECONNREFUSED…` and it exits |
| Delete `MONGO_URI` from `.env` | `❌ Missing required env vars: MONGO_URI` |

**Atlas tip:** if the connection times out, add your IP under *Network Access* in Atlas. URL-encode special characters in the password (`@` → `%40`).
