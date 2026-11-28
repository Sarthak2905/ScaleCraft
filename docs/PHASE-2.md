# Phase 2 — Admin Authentication

## Goal
Only ScaleCraft admins can change content or read leads. This phase adds a secure login system on the server. The admin login *screen* comes in Phase 6; for now you test with VS Code REST Client, Thunder Client or Postman.

## Key decisions (and why)

| Decision | Why |
|---|---|
| **No signup route** | It's an agency site, not a SaaS. Admins are created by a script (`npm run seed:admin`). Nobody on the internet can register. |
| **JWT stored in an HttpOnly cookie** (not localStorage) | JavaScript can't read HttpOnly cookies, so even if an XSS bug sneaks in, the token can't be stolen. The browser sends the cookie automatically, so React doesn't need to attach headers. |
| **bcrypt with 12 salt rounds** | Passwords are stored as slow one-way hashes. Even if the database leaks, the real passwords don't. |
| **Same error for "wrong email" and "wrong password"** | Stops attackers from discovering which emails have accounts. |
| **Rate limit: 10 failed logins / 15 min / IP** | Makes password guessing impractical. Successful logins don't count. |
| **`passwordChangedAt` check** | Changing your password logs out every other device that had an old token. |
| **Zod validation middleware** | Bad input is rejected with clear per-field messages *before* it reaches the controller. Reused for every form in later phases. |
| **`sameSite: 'lax'` in dev, `'none'` + `secure` in prod** | Dev runs through the Vite proxy (same site). In production the frontend (Vercel) and API (Render) are different sites, so the cookie must be `SameSite=None; Secure` or the browser drops it. |

## How login works

```
POST /api/auth/login { email, password }
   │
   ├─ loginLimiter       → too many failures? 429
   ├─ validate(loginSchema) → trims + lowercases email, checks fields → 400 if bad
   └─ login controller
        ├─ Admin.findOne({ email }).select('+password')
        ├─ bcrypt.compare(password, hash)   → no match? 401
        ├─ save lastLoginAt
        ├─ signToken(admin._id)             → JWT { sub: id, iat, exp }
        └─ res.cookie('sc_token', jwt, { httpOnly, sameSite, secure, maxAge: 7d })
```

## How a protected request works

```
GET /api/auth/me   (browser sends Cookie: sc_token=...)
   │
   └─ protect middleware
        ├─ no cookie?                    → 401 "Not logged in"
        ├─ jwt.verify fails?             → 401 "Invalid session" / "Session expired"
        ├─ admin deleted?                → 401
        ├─ password changed after iat?   → 401 "Password was changed"
        └─ req.admin = admin → next() → controller
```

From Phase 3 onwards, every create/update/delete route gets `protect` in front of it.

## New files

| File | Purpose |
|---|---|
| `server/src/models/Admin.js` | Schema: name, email (unique, lowercase), password (`select: false`), role (`superadmin`/`admin`), lastLoginAt, passwordChangedAt. **Pre-save hook** hashes the password. Methods `comparePassword()` and `changedPasswordAfter()`. `toJSON` strips the password so it can never leak in a response. |
| `server/src/utils/token.js` | `signToken`, `verifyToken`, `setAuthCookie`, `clearAuthCookie`. All JWT/cookie settings in one place. |
| `server/src/middleware/auth.js` | `protect` (requires login) and `restrictTo('superadmin')` (requires a role). |
| `server/src/middleware/validate.js` | `validate(zodSchema)`: validates `req.body`, replaces it with the cleaned data, returns 400 with `details: { field: message }`. |
| `server/src/middleware/rateLimit.js` | `loginLimiter`. |
| `server/src/validators/auth.validators.js` | `loginSchema`, `changePasswordSchema` (8–72 chars, a letter and a number, must differ from current). |
| `server/src/controllers/auth.controller.js` | `login`, `logout`, `getMe`, `changePassword`. |
| `server/src/routes/auth.routes.js` | Wires URL → middleware chain → controller. |
| `server/src/scripts/seedAdmin.js` | Creates the first superadmin from `.env`; `--reset` resets the password. |
| `docs/api-tests.http` | Ready-made requests for VS Code REST Client. |

**Changed:** `config/env.js` (requires `JWT_SECRET` ≥ 32 chars, adds `JWT_EXPIRES_IN`, `COOKIE_NAME`), `routes/index.js` (mounts `/auth`), `.env.example`, `package.json` (`seed:admin` script).

## API

| Method | Route | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/api/auth/login` | – | `{ email, password }` | 200 + cookie, `{ admin }` |
| POST | `/api/auth/logout` | – | – | 200, cookie cleared |
| GET | `/api/auth/me` | ✅ | – | 200 `{ admin }` or 401 |
| PATCH | `/api/auth/change-password` | ✅ | `{ currentPassword, newPassword }` | 200 + fresh cookie |

## How to test Phase 2

1. Run `npm install` inside `server/` (new packages: bcryptjs, jsonwebtoken, zod, express-rate-limit).
2. **Add the new variables to your existing `server/.env`** (see `.env.example`). Generate the secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
   ```
   JWT_SECRET=<paste the output>
   JWT_EXPIRES_IN=7d
   ADMIN_NAME=ScaleCraft Admin
   ADMIN_EMAIL=admin@scalecraft.com
   ADMIN_PASSWORD=ChangeMe123
   ```
3. `cd server && npm run seed:admin` → `✅ Admin created: admin@scalecraft.com (superadmin)`
4. Run it again → `ℹ️ Admin ... already exists` (proves it's safe to re-run).
5. `npm run dev` from the root.
6. Open `docs/api-tests.http` in VS Code (REST Client extension) and send requests 1→8 in order:

| # | Request | Expected |
|---|---|---|
| 1 | GET /me (no login) | 401 Not logged in |
| 2 | Login, bad email | 400 with `details.email` + `details.password` |
| 3 | Login, wrong password | 401 Invalid email or password |
| 4 | Login, correct | 200, response headers show `Set-Cookie: sc_token=…; HttpOnly; SameSite=Lax` |
| 5 | GET /me | 200 with admin, **no `password` field** |
| 6 | Change password | 200 Password changed |
| 7 | Logout | 200, cookie cleared |
| 8 | GET /me | 401 |

7. **Check MongoDB** (Compass or Atlas → `scalecraft.admins`): the `password` field starts with `$2b$12$…`, never plain text.
8. **Brute force:** send request 3 eleven times → after 10 failures you get **429 Too many login attempts**.

After step 6 the password is `NewPass456`. To go back: `npm run seed:admin -- --reset`.
