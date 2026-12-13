import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import Car from '../models/Car.js'

const dayMs = 86_400_000

export function bookingDates(pickup, dropoff, now = new Date()) {
  const parse = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
    const date = new Date(value)
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value ? date : null
  }
  const pickupDate = parse(pickup)
  const returnDate = parse(dropoff)
  if (!pickupDate || !returnDate || pickup < now.toISOString().slice(0, 10) || pickupDate >= returnDate) {
    throw Object.assign(new Error('Choose a pickup date today or later and a return date after pickup.'), { status: 400 })
  }
  return { pickupDate, returnDate }
}

export function overlapQuery({ pickupDate, returnDate }) {
  return { pickupDate: { $lt: returnDate }, returnDate: { $gt: pickupDate } }
}

export async function checkAvailabilityOfCar(req, res) {
  const { location, pickupDate, returnDate } = req.body ?? {}
  if (typeof location !== 'string' || !location.trim()) {
    return res.status(400).json({ success: false, message: 'Select a pickup location.' })
  }
  const dates = bookingDates(pickupDate, returnDate)
  const cars = await Car.find({ location, isAvailable: true, owner: { $ne: null } })
  const booked = await Booking.distinct('car', { car: { $in: cars.map(car => car._id) }, ...overlapQuery(dates) })
  const blocked = new Set(booked.map(String))
  res.json({ success: true, availableCars: cars.filter(car => !blocked.has(car.id)) })
}

export async function createBooking(req, res) {
  const { car: carId, pickupDate, returnDate } = req.body ?? {}
  const dates = bookingDates(pickupDate, returnDate)
  if (!mongoose.isObjectIdOrHexString(carId)) return res.status(400).json({ success: false, message: 'Invalid car.' })
  await mongoose.connection.transaction(async session => {
    // A write to the car serializes concurrent reservations and availability changes.
    const car = await Car.findOneAndUpdate(
      { _id: carId, isAvailable: true, owner: { $ne: null } },
      { $inc: { bookingRevision: 1 } }, { session }
    )
    if (!car || await Booking.exists({ car: carId, ...overlapQuery(dates) }).session(session)) {
      throw Object.assign(new Error('Car is not available for those dates.'), { status: 409 })
    }
    const price = Math.round(car.pricePerDay * Math.ceil((dates.returnDate - dates.pickupDate) / dayMs) * 100) / 100
    await Booking.create([{ car: car.id, owner: car.owner, user: req.user.id, ...dates, price }], { session })
  })
  res.status(201).json({ success: true, message: 'Booking created.' })
}

async function sendBookings(res, filter) {
  const bookings = await Booking.find(filter).populate('car').sort({ createdAt: -1 })
  res.json({ success: true, bookings })
}

export const getUserBookings = (req, res) => sendBookings(res, { user: req.user.id })
export const getOwnerBookings = (req, res) => sendBookings(res, { owner: req.user.id })

export async function changeBookingStatus(req, res) {
  const { bookingId, status } = req.body ?? {}
  if (!mongoose.isObjectIdOrHexString(bookingId) || !['confirmed', 'cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid booking or status.' })
  }
  const result = await Booking.updateOne({ _id: bookingId, owner: req.user.id, status: 'pending' }, { status })
  if (!result.modifiedCount) return res.status(404).json({ success: false, message: 'Pending booking not found.' })
  res.json({ success: true, message: 'Status updated.' })
}
