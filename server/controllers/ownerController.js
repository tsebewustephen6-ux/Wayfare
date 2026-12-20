import Car from '../models/Car.js'
import Booking from '../models/Booking.js'
import User from '../models/User.js'
import { uploadImage } from '../configs/imageKit.js'

import { car as carSchema, parse } from '../validation/schemas.js'

export async function changeRoleToOwner(req, res) {
  if (req.user.isDemo && req.user.role === 'user') {
    return res.status(403).json({ success: false, message: 'Demo Renter stays a renter account. Use Demo Owner or create an account to list cars.' })
  }
  await User.updateOne({ _id: req.user.id }, { role: 'owner' })
  res.json({ success: true, message: 'Now you can list cars.' })
}

async function saveCar(req, res, existing) {
  let input
  try {
    input = JSON.parse(req.body?.carData)
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid car details.' })
  }
  const { existingImages = [], ...data } = parse(carSchema, input)
  const ownedImages = new Set([existing?.image, ...(existing?.images ?? [])])
  const files = [...(req.files?.images ?? []), ...(req.files?.image ?? [])]
  if (existingImages.some(url => !ownedImages.has(url)) || existingImages.length + files.length > 5 || !existingImages.length && !files.length) {
    return res.status(400).json({ success: false, message: 'Select one to five vehicle photos.' })
  }
  const images = [...existingImages, ...await Promise.all(files.map(file => uploadImage(file, 1280)))]
  const details = { ...data, image: images[0], images }
  const car = existing
    ? await Car.findOneAndUpdate({ _id: existing.id, owner: req.user.id }, details, { returnDocument: 'after', runValidators: true })
    : await Car.create({ ...details, owner: req.user.id })
  if (!car) return res.status(404).json({ success: false, message: 'Car not found.' })
  res.status(existing ? 200 : 201).json({ success: true, car, message: existing ? 'Car updated.' : 'Car added.' })
}

export const addCar = (req, res) => saveCar(req, res)

export async function editCar(req, res) {
  const car = await Car.findOne({ _id: req.params.id, owner: req.user.id })
  if (!car) return res.status(404).json({ success: false, message: 'Car not found.' })
  return saveCar(req, res, car)
}

export async function getOwnerCars(req, res) {
  const cars = await Car.find({ owner: req.user.id }).sort({ createdAt: -1 })
  res.json({ success: true, cars })
}

export async function toggleCarAvailability(req, res) {
  const car = await Car.findOneAndUpdate({ _id: req.body?.carId ?? null, owner: req.user.id },
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }], { returnDocument: 'after', updatePipeline: true })
  if (!car) return res.status(404).json({ success: false, message: 'Car not found.' })
  res.json({ success: true, message: 'Availability updated.' })
}

export async function deleteCar(req, res) {
  const existing = await Car.findOne({ _id: req.body?.carId ?? null, owner: req.user.id }).select('isDemo')
  if (!existing) return res.status(404).json({ success: false, message: 'Car not found.' })
  if (existing.isDemo) {
    return res.status(403).json({ success: false, message: 'Demo fleet vehicles cannot be deleted. Add a new vehicle to test deletion.' })
  }
  await Car.updateOne({ _id: existing.id }, { owner: null, isAvailable: false })
  res.json({ success: true, message: 'Car removed.' })
}

export async function getDashboardData(req, res) {
  const owner = req.user.id
  const [totalCars, availableCars, bookings] = await Promise.all([
    Car.countDocuments({ owner }),
    Car.countDocuments({ owner, isAvailable: true }),
    Booking.find({ owner }).populate('car').populate('user', 'name email image').sort({ createdAt: -1 })
  ])
  const statuses = ['pending', 'confirmed', 'cancelled', 'completed']
  const counts = Object.fromEntries(statuses.map(status => [status, 0]))
  const now = new Date()
  const monthKey = date => date.toISOString().slice(0, 7)
  const revenueSeries = Array.from({ length: 6 }, (_, index) => ({
    month: monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1))),
    revenue: 0, bookings: 0
  }))
  const buckets = new Map(revenueSeries.map(item => [item.month, item]))
  let totalRevenue = 0
  for (const booking of bookings) {
    counts[booking.status]++
    const bucket = buckets.get(monthKey(booking.createdAt))
    if (bucket) bucket.bookings++
    if (booking.status === 'confirmed' || booking.status === 'completed') {
      const cents = Math.round(booking.price * 100)
      totalRevenue += cents
      if (bucket) bucket.revenue += cents
    }
  }
  for (const bucket of revenueSeries) bucket.revenue /= 100
  const monthlyRevenue = revenueSeries[5].revenue
  const previousMonthRevenue = revenueSeries[4].revenue
  const revenueDeltaPercent = previousMonthRevenue
    ? Math.round((monthlyRevenue / previousMonthRevenue - 1) * 10000) / 100 : null
  res.json({ success: true, dashboardData: {
    totalCars, availableCars, totalBookings: bookings.length, pendingBookings: counts.pending,
    confirmedBookings: counts.confirmed, cancelledBookings: counts.cancelled, completedBookings: counts.completed,
    monthlyRevenue, previousMonthRevenue, revenueDeltaPercent, revenueSeries, totalRevenue: totalRevenue / 100,
    statusBreakdown: statuses.map(status => ({ status, count: counts[status] })), recentBookings: bookings.slice(0, 8)
  } })
}

export async function updateUserImage(req, res) {
  const image = await uploadImage(req.file, 400)
  await User.updateOne({ _id: req.user.id }, { image })
  res.json({ success: true, image, message: 'Image updated.' })
}
