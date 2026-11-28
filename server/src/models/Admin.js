// Admin user — the only kind of account in this app (public visitors never log in).
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // creates a unique index → duplicate emails throw code 11000 (→ 409)
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false, // NEVER returned by queries unless you ask: .select('+password')
    },
    role: {
      type: String,
      enum: ['superadmin', 'admin'],
      default: 'admin',
    },
    lastLoginAt: Date,
    // Bumped when the password changes → tokens issued before this are rejected
    passwordChangedAt: Date,
  },
  { timestamps: true }
)

// Hash the password whenever it's new or changed. Plain-text passwords never reach MongoDB.
adminSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS)
  // 1s in the past: a token issued right after this (same second) must still be valid
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000)
})

// Instance method: admin.comparePassword('typed password') → true/false
adminSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

// Was the password changed AFTER this token was issued? (JWT `iat` is in seconds)
adminSchema.methods.changedPasswordAfter = function (tokenIssuedAtSec) {
  if (!this.passwordChangedAt) return false
  return Math.floor(this.passwordChangedAt.getTime() / 1000) > tokenIssuedAtSec
}

// Strip private fields whenever an admin is sent as JSON
adminSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password
    delete ret.__v
    return ret
  },
})

export const Admin = mongoose.model('Admin', adminSchema)
