import { connectDB } from '../configs/db.js'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export function jwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) throw Object.assign(new Error('Set JWT_SECRET to at least 32 characters.'), { status: 503 })
  return secret
}

export async function protect(req, res, next) {
  const header = req.get('Authorization')
  if (!header) return res.status(401).json({ success: false, message: 'Please log in.' })
  const secret = jwtSecret()
  let subject
  try {
    subject = jwt.verify(header.replace(/^Bearer\s+/i, ''), secret, { algorithms: ['HS256'] }).sub
  } catch {
    return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' })
  }
  if (subject) await connectDB()
  req.user = subject && await User.findById(subject)
  if (!req.user) return res.status(401).json({ success: false, message: 'Please log in.' })
  next()
}

export function requireOwner(req, res, next) {
  if (req.user.role !== 'owner') return res.status(403).json({ success: false, message: 'Owner access required.' })
  next()
}
