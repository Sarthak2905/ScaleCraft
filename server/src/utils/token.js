// Everything about the JWT and the cookie that carries it lives here.
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export const signToken = (adminId) =>
  jwt.sign({ sub: adminId.toString() }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN })

// Throws if the token is invalid, tampered with, or expired
export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET)

// Cookie settings:
// - httpOnly: JavaScript in the browser can't read it → XSS can't steal the token
// - secure:   only sent over HTTPS (production)
// - sameSite: 'lax' — the browser never sends the cookie on requests started by other sites.
//             Works because the browser only ever sees ONE domain (Vite proxy in dev,
//             Render static-site /api rewrite in prod). 'none' only if you split domains (COOKIE_SAME_SITE=none),
//             and then Safari/Brave may block it as a third-party cookie.
const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd || env.COOKIE_SAME_SITE === 'none', // 'none' requires secure
  sameSite: env.COOKIE_SAME_SITE,
  path: '/',
})

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export const setAuthCookie = (res, token) => {
  res.cookie(env.COOKIE_NAME, token, { ...cookieOptions(), maxAge: SEVEN_DAYS_MS })
}

export const clearAuthCookie = (res) => {
  res.clearCookie(env.COOKIE_NAME, cookieOptions())
}
