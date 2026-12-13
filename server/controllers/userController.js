import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Car from '../models/Car.js'
import { jwtSecret } from '../middleware/auth.js'

const generateToken = (id, secret) => jwt.sign({ sub: String(id) }, secret, { expiresIn: '7d' })
const emailAddress = (email) => typeof email === 'string' ? email.trim().toLowerCase() : ''
const validPassword = (password) => typeof password === 'string' && Buffer.byteLength(password) <= 72

export async function registerUser(req, res) {
  const { name, email, password } = req.body ?? {}
  const address = emailAddress(email)
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || address.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || !validPassword(password) || password.length < 8) {
    return res.status(400).json({ success: false, message: 'Enter a name, a valid email and a password of at least 8 characters and at most 72 bytes.' })
  }
  const secret = jwtSecret()
  if (await User.exists({ email: address })) return res.status(409).json({ success: false, message: 'Email already registered.' })
  const user = await User.create({ name: name.trim(), email: address, password: await bcrypt.hash(password, 10) })
  res.status(201).json({ success: true, token: generateToken(user.id, secret) })
}

export async function loginUser(req, res) {
  const { email, password } = req.body ?? {}
  const secret = jwtSecret()
  const user = validPassword(password) && await User.findOne({ email: emailAddress(email) }).select('+password')
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' })
  }
  res.json({ success: true, token: generateToken(user.id, secret) })
}

export function getUserData(req, res) {
  res.json({ success: true, user: req.user })
}

export async function getCars(_req, res) {
  const cars = await Car.find({ isAvailable: true, owner: { $ne: null } }).sort({ createdAt: -1 })
  res.json({ success: true, cars })
}
