import Review from '../models/Review.js'
import { stripeClient, refundBooking } from '../configs/stripe.js'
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

export function calculatePricing(pricePerDay, { pickupDate, returnDate }) {
  const days = Math.ceil((returnDate - pickupDate) / dayMs)
  const baseCents = Math.round(pricePerDay * days * 100)
  const feeCents = Math.round(baseCents / 10)
  return { days, basePrice: baseCents / 100, serviceFee: feeCents / 100, price: (baseCents + feeCents) / 100 }
}

export function overlapQuery({ pickupDate, returnDate }) {
  return { status: { $ne: 'cancelled' }, pickupDate: { $lt: returnDate }, returnDate: { $gt: pickupDate } }
}

export async function checkAvailabilityOfCar(req, res) {
  const { location, pickupDate, returnDate } = req.body ?? {}
  const dates = bookingDates(pickupDate, returnDate)
  const cars = await Car.find({ ...(location ? { location } : {}), isAvailable: true, owner: { $ne: null } })
  const booked = await Booking.distinct('car', { car: { $in: cars.map(car => car._id) }, ...overlapQuery(dates) })
  const blocked = new Set(booked.map(String))
  res.json({ success: true, availableCars: cars.filter(car => !blocked.has(car.id)) })
}

export async function createBooking(req, res) {
  const { car: carId, pickupDate, returnDate } = req.body ?? {}
  const dates = bookingDates(pickupDate, returnDate)
  if (!mongoose.isObjectIdOrHexString(carId)) return res.status(400).json({ success: false, message: 'Invalid car.' })
  const stripe = req.body.paymentMethod === 'stripe' ? stripeClient() : null
  const paymentMethod = stripe ? 'stripe' : 'pay_at_pickup'
  const clientUrl = (process.env.CLIENT_URL ?? (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173')).split(',')[0].trim()
  if (stripe && !clientUrl) throw Object.assign(new Error('Configure CLIENT_URL for online payments.'), { status: 503 })
  const booking = await mongoose.connection.transaction(async session => {
    // A write to the car serializes concurrent reservations and availability changes.
    const car = await Car.findOneAndUpdate(
      { _id: carId, isAvailable: true, owner: { $ne: null } },
      { $inc: { bookingRevision: 1 } }, { session }
    )
    if (car && String(car.owner) === String(req.user.id)) {
      throw Object.assign(new Error('You cannot book your own vehicle.'), { status: 400 })
    }
    if (!car || await Booking.exists({ car: carId, ...overlapQuery(dates) }).session(session)) {
      throw Object.assign(new Error('Car is not available for those dates.'), { status: 409 })
    }
    const pricing = calculatePricing(car.pricePerDay, dates)

    const [reservation] = await Booking.create([{ car: car.id, owner: car.owner, user: req.user.id, ...dates, ...pricing, paymentMethod }], { session })
    return reservation
  })
  if (!stripe) return res.status(201).json({ success: true, booking })
  let checkout
  try {
    checkout = await stripe.checkout.sessions.create({
      mode: 'payment',
      metadata: { bookingId: booking.id },
      line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: Math.round(booking.price * 100), product_data: { name: 'Wayfare vehicle reservation' } } }],
      success_url: clientUrl + '/my-bookings?payment=success',
      cancel_url: clientUrl + '/my-bookings?payment=cancelled'
    }, { idempotencyKey: 'wayfare-checkout-' + booking.id })
    await Booking.updateOne({ _id: booking.id }, { stripeSessionId: checkout.id })
  } catch (error) {
    if (checkout) await stripe.checkout.sessions.expire(checkout.id).catch(() => {})
    await Booking.updateOne({ _id: booking.id, status: 'pending', paymentStatus: 'unpaid' }, { status: 'cancelled', cancelledAt: new Date() })
    throw error
  }
  return res.status(201).json({ success: true, booking, checkoutUrl: checkout.url })
}

export async function getUserBookings(req, res) {
  const bookings = await Booking.find({ user: req.user.id }).populate('car').sort({ createdAt: -1 }).lean()
  const reviewed = new Set((await Review.distinct('booking', { user: req.user.id })).map(String))
  res.json({ success: true, bookings: bookings.map(booking => ({ ...booking, hasReview: reviewed.has(String(booking._id)) })) })
}

export async function getOwnerBookings(req, res) {
  const bookings = await Booking.find({ owner: req.user.id }).populate('car').populate('user', 'name email image').sort({ createdAt: -1 })
  res.json({ success: true, bookings })
}

async function applyStatus(filter, status, role) {
  await mongoose.connection.transaction(async session => {
    const booking = await Booking.findOne(filter).session(session)
    if (!booking) throw Object.assign(new Error('No eligible booking found.'), { status: 404 })
    if (status === 'confirmed' && booking.paymentMethod === 'stripe' && booking.paymentStatus !== 'paid') {
      throw Object.assign(new Error('Wait for the online payment before confirming.'), { status: 409 })
    }
    booking.status = status
    if (status === 'cancelled') {
      booking.cancelledBy = role
      booking.cancelledAt = new Date()
      if (booking.paymentStatus === 'paid' && booking.paymentMethod === 'stripe') {
        await refundBooking(stripeClient(), booking.id, booking.stripePaymentIntentId)
        booking.paymentStatus = 'refunded'
      }
    }
    await booking.save({ session, validateModifiedOnly: true })
    if (status === 'confirmed') await Car.updateOne({ _id: booking.car }, { $inc: { tripCount: 1 } }, { session })
  })
}

export async function cancelBooking(req, res) {
  const today = new Date(new Date().toISOString().slice(0, 10))
  await applyStatus({ _id: req.body.bookingId, user: req.user.id,
    $or: [{ status: 'pending' }, { status: 'confirmed', pickupDate: { $gt: today } }] }, 'cancelled', 'user')
  res.json({ success: true })
}

export async function changeBookingStatus(req, res) {
  const { bookingId, status } = req.body
  await applyStatus({ _id: bookingId, owner: req.user.id, status: 'pending' }, status, 'owner')
  res.json({ success: true })
}
