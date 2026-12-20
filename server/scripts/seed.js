import 'dotenv/config'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { connectDB } from '../configs/db.js'
import User from '../models/User.js'
import Car from '../models/Car.js'
import Booking from '../models/Booking.js'
import Review from '../models/Review.js'
import { calculatePricing } from '../controllers/bookingController.js'
import { vehicles } from './vehicles.js'

async function seed() {
  await connectDB()
  await Promise.all([User.init(), Car.init(), Booking.init(), Review.init()])
  const adminPassword = await bcrypt.hash('admin', 10)
  const demoPassword = await bcrypt.hash('WayfareDemo2026!', 10)
  const now = new Date()
  const start = (offset, day = 4) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, day))
  const rows = [
    [0, -3, 'confirmed', 5, 'The Carrera made the coast drive. Pickup was quick and the car matched the listing.'],
    [1, -2, 'confirmed', 5, 'Quiet on the highway with plenty of room for our luggage.'],
    [2, -1, 'confirmed', 4, 'The Taycan was ready on time and the host explained charging clearly.'],
    [3, 0, 'confirmed', 5, 'The BMW was comfortable on a long drive. The handover took only a few minutes.'],
    [4, 0, 'pending'],
    [5, -1, 'cancelled']
  ]
  await mongoose.connection.transaction(async session => {
    const owner = await User.findOneAndUpdate(
      { email: { $in: ['admin', 'owner@wayfare.demo'] }, isDemo: true },
      { $set: { name: 'Admin', email: 'admin', role: 'owner', password: adminPassword, isDemo: true } },
      { upsert: true, returnDocument: 'after', session }
    )
    const user = await User.findOneAndUpdate(
      { email: 'customer@wayfare.demo', isDemo: true },
      { $setOnInsert: { name: 'Wayfare Demo Renter', email: 'customer@wayfare.demo', role: 'user', isDemo: true, password: demoPassword } },
      { upsert: true, returnDocument: 'after', session }
    )
    const cars = []
    for (const vehicle of vehicles) {
      cars.push(await Car.findOneAndUpdate({ owner: owner.id, brand: vehicle.brand, model: vehicle.model },
        { $set: { isDemo: true }, $setOnInsert: { ...vehicle, owner: owner.id } }, { upsert: true, returnDocument: 'after', session }))
    }
    for (const [index, offset, status, rating, comment] of rows) {
      const car = cars[index]
      const pickupDate = status === 'pending' ? start(1) : start(offset)
      const returnDate = new Date(+pickupDate + 3 * 86400000)
      const createdAt = start(offset, 1)
      const booking = await Booking.findOneAndUpdate({ car: car.id, user: user.id, owner: owner.id },
        { $setOnInsert: { pickupDate, returnDate, status, createdAt, ...calculatePricing(car.pricePerDay, { pickupDate, returnDate }) } },
        { upsert: true, session, returnDocument: 'after', timestamps: false })
      if (rating && ['confirmed', 'completed'].includes(booking.status)) {
        await Review.updateOne({ booking: booking.id },
          { $setOnInsert: { car: car.id, user: user.id, rating, comment, createdAt: returnDate } },
          { upsert: true, session, timestamps: false })
      }
    }
    for (const car of cars) {
      const [stats] = await Review.aggregate([{ $match: { car: car._id } }, { $group: { _id: null, ratingAverage: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }]).session(session)
      const tripCount = await Booking.countDocuments({ car: car.id, status: { $in: ['confirmed', 'completed'] } }).session(session)
      await Car.updateOne({ _id: car.id }, { ratingAverage: stats?.ratingAverage ?? 0, reviewCount: stats?.reviewCount ?? 0, tripCount }, { session })
    }
  })
  console.log('Wayfare demo data is ready.')
}

try {
  await seed()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
