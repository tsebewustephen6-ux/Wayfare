import mongoose from 'mongoose'
import { Router } from 'express'
import { connectDB } from '../configs/db.js'
import { stripeClient, refundBooking } from '../configs/stripe.js'
import { protect } from '../middleware/auth.js'
import { newsletter, review, validate } from '../validation/schemas.js'
import Booking from '../models/Booking.js'
import Car from '../models/Car.js'
import Review from '../models/Review.js'
import NewsletterSubscriber from '../models/NewsletterSubscriber.js'

export const reviews = Router()
export const mailingList = Router()
const loadDatabase = async (_req, _res, next) => { await connectDB(); next() }

reviews.get('/featured', loadDatabase, async (_req, res) => {
  const featured = await Review.find().sort({ rating: -1, createdAt: -1 }).limit(6)
    .populate('user', 'name image').populate('car', 'brand model year location')
  res.json({ success: true, reviews: featured })
})

reviews.post('/', protect, validate(review), async (req, res) => {
  const { bookingId, car, rating, comment } = req.body
  const created = await mongoose.connection.transaction(async session => {
    const booking = await Booking.findOne({ _id: bookingId, user: req.user.id, status: { $in: ['confirmed', 'completed'] } }).session(session)
    if (!booking || car && car !== String(booking.car)) throw Object.assign(new Error('An eligible reservation is required.'), { status: 403 })
    await Car.updateOne({ _id: booking.car }, { $inc: { bookingRevision: 1 } }, { session })
    if (await Review.exists({ booking: bookingId }).session(session)) throw Object.assign(new Error('This booking already has a review.'), { status: 409 })
    const [entry] = await Review.create([{ booking: bookingId, car: booking.car, user: req.user.id, rating, comment }], { session })
    const [stats] = await Review.aggregate([{ $match: { car: booking.car } }, { $group: { _id: null, ratingAverage: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }]).session(session)
    await Car.updateOne({ _id: booking.car }, { ratingAverage: stats.ratingAverage, reviewCount: stats.reviewCount }, { session })
    return entry
  })
  res.status(201).json({ success: true, review: created })
})

mailingList.post('/subscribe', validate(newsletter), loadDatabase, async (req, res) => {
  const { email } = req.body
  await NewsletterSubscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true })
  res.json({ success: true })
})

export async function stripeWebhook(req, res) {
  const stripe = stripeClient()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !secret) return res.status(503).json({ success: false, message: 'Online payment webhooks are unavailable.' })
  let event
  try {
    event = stripe.webhooks.constructEvent(req.body, req.get('stripe-signature'), secret)
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid webhook signature.' })
  }
  const checkout = event.data.object
  const bookingId = checkout.metadata?.bookingId
  if (!['checkout.session.expired', 'checkout.session.completed'].includes(event.type) || !mongoose.isObjectIdOrHexString(bookingId)) {
    return res.json({ success: true })
  }
  await connectDB()
  await mongoose.connection.transaction(async session => {
    const booking = await Booking.findOne({ _id: bookingId, paymentMethod: 'stripe',
      stripeSessionId: { $in: ['', checkout.id] }, paymentStatus: 'unpaid' }).session(session)
    if (!booking) return
    if (event.type === 'checkout.session.expired') {
      if (booking.status !== 'pending') return
      booking.status = 'cancelled'
      booking.cancelledAt = new Date()
    } else {
      if (checkout.payment_status !== 'paid' || checkout.amount_total !== Math.round(booking.price * 100) || checkout.currency !== 'usd') return
      booking.stripePaymentIntentId = checkout.payment_intent
      if (booking.status === 'cancelled') {
        await refundBooking(stripe, booking.id, booking.stripePaymentIntentId)
        booking.paymentStatus = 'refunded'
      } else {
        booking.paymentStatus = 'paid'
        if (booking.status === 'pending') {
          booking.status = 'confirmed'
          await Car.updateOne({ _id: booking.car }, { $inc: { tripCount: 1 } }, { session })
        }
      }
    }
    booking.stripeSessionId = checkout.id
    await booking.save({ session, validateModifiedOnly: true })
  })
  res.json({ success: true })
}
