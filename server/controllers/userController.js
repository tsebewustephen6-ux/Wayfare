import mongoose from 'mongoose'
import { z } from 'zod'
import Booking from '../models/Booking.js'
import Review from '../models/Review.js'
import { CITIES, CATEGORIES, CAR_FEATURES, TRANSMISSIONS, FUEL_TYPES } from '../configs/constants.js'
import { parse } from '../validation/schemas.js'
import { bookingDates, overlapQuery } from './bookingController.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Car from '../models/Car.js'
import { jwtSecret } from '../middleware/auth.js'

const generateToken = (id, secret) => jwt.sign({ sub: String(id) }, secret, { expiresIn: '7d' })
const emailAddress = (email) => typeof email === 'string' ? email.trim().toLowerCase() : ''
const validPassword = (password) => typeof password === 'string' && Buffer.byteLength(password) <= 72

export async function registerUser(req, res) {
  const { name, email, password, phone } = req.body ?? {}
  const address = emailAddress(email)
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || address.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || !validPassword(password) || password.length < 8) {
    return res.status(400).json({ success: false, message: 'Enter a name, a valid email and a password of at least 8 characters and at most 72 bytes.' })
  }
  const secret = jwtSecret()
  if (await User.exists({ email: address })) return res.status(409).json({ success: false, message: 'Email already registered.' })
  const user = await User.create({ name: name.trim(), email: address, phone, password: await bcrypt.hash(password, 10) })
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


const numeric = z.coerce.number().nonnegative().optional()
const querySchema = z.strictObject({
  q: z.string().trim().max(100).optional(), location: z.enum(CITIES).optional(),
  category: z.enum(CATEGORIES).optional(), transmission: z.enum(TRANSMISSIONS).optional(),
  fuel_type: z.enum(FUEL_TYPES).optional(), minPrice: numeric, maxPrice: numeric,
  minSeats: z.coerce.number().int().positive().optional(), features: z.string().max(500).optional(),
  pickupDate: z.iso.date().optional(), returnDate: z.iso.date().optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating_desc']).default('newest'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12)
})
const sorts = { newest: { createdAt: -1 }, price_asc: { pricePerDay: 1 }, price_desc: { pricePerDay: -1 }, rating_desc: { ratingAverage: -1 } }
const publicFleet = { isAvailable: true, owner: { $ne: null } }

export async function getCars(req, res) {
  const { q, location, category, transmission, fuel_type, minPrice, maxPrice, minSeats, features, pickupDate, returnDate, sort, page, limit } = parse(querySchema, req.query)
  const filter = { ...publicFleet }
  for (const [key, value] of Object.entries({ location, category, transmission, fuel_type })) {
    if (value) filter[key] = value
  }
  if (q) {
    filter.$and = q.split(/\s+/).map(term => {
      const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      return { $or: ['brand', 'model', 'location', 'description', 'features'].map(key => ({ [key]: pattern })) }
    })
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.pricePerDay = { ...(minPrice === undefined ? {} : { $gte: minPrice }), ...(maxPrice === undefined ? {} : { $lte: maxPrice }) }
  }
  if (minSeats) filter.seating_capacity = { $gte: minSeats }
  if (features) filter.features = { $all: parse(z.array(z.enum(CAR_FEATURES)), features.split(',')) }
  if (pickupDate || returnDate) {
    filter._id = { $nin: await Booking.distinct('car', overlapQuery(bookingDates(pickupDate, returnDate))) }
  }
  const [cars, total, highest] = await Promise.all([
    Car.find(filter).sort({ ...sorts[sort], _id: 1 }).skip((page - 1) * limit).limit(limit),
    Car.countDocuments(filter),
    Car.findOne(publicFleet).sort({ pricePerDay: -1 }).select('pricePerDay').lean()
  ])
  res.json({ success: true, cars, total, page, totalPages: Math.ceil(total / limit),
    filters: { locations: CITIES, categories: CATEGORIES, features: CAR_FEATURES, maxPrice: highest?.pricePerDay ?? 0, transmissions: TRANSMISSIONS, fuelTypes: FUEL_TYPES } })
}

export async function getCar(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid vehicle.' })
  const car = await Car.findOne({ ...publicFleet, _id: req.params.id }).populate('owner', 'name image')
  if (!car) return res.status(404).json({ success: false, message: 'Vehicle not found.' })
  const today = new Date(new Date().toISOString().slice(0, 10))
  const [bookedRanges, reviews] = await Promise.all([
    Booking.find({ car: car.id, status: { $ne: 'cancelled' }, returnDate: { $gte: today } }).select('pickupDate returnDate -_id'),
    Review.find({ car: car.id }).populate('user', 'name image').sort({ createdAt: -1 })
  ])
  res.json({ success: true, car, bookedRanges, reviews })
}
