// Rate limiters. loginLimiter blocks password-guessing (brute force) attacks.
import rateLimit from 'express-rate-limit'

// Every API request: 300 per 15 min per IP. Real visitors use ~10; this only stops abuse/scrapers.
// Health checks are exempt (Render pings it constantly).
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  skip: (req) => req.path === '/health',
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down and try again shortly.' },
})

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // 10 attempts per IP per window
  skipSuccessfulRequests: true, // only failed logins count
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
})

// Contact form: 5 submissions per IP per hour — plenty for humans, stops floods.
// skipFailedRequests: a rejected form (400 typo) doesn't use up the visitor's allowance.
// Bots still count, because they get a fake 201 "success".
export const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skipFailedRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent. Please try again in an hour, or email us directly.' },
})

// Uploads: 60 per 15 minutes per IP — generous for an admin, stops a runaway script
export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many uploads. Please wait a few minutes.' },
})
