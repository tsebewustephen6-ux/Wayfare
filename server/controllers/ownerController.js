import Car from '../models/Car.js'
import Booking from '../models/Booking.js'
import User from '../models/User.js'
import { uploadImage } from '../configs/imageKit.js'

const cities = ['New York', 'Los Angeles', 'Houston', 'Chicago']

export async function changeRoleToOwner(req, res) {
  await User.updateOne({ _id: req.user.id }, { role: 'owner' })
  res.json({ success: true, message: 'Now you can list cars.' })
}

export async function addCar(req, res) {
  let data
  try {
    data = JSON.parse(req.body?.carData)
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid car details.' })
  }
  const { brand, model, year, pricePerDay, category, transmission, fuel_type, seating_capacity, location, description } = data ?? {}
  const labels = [brand, model, category, transmission, fuel_type]
  if (labels.some(value => typeof value !== 'string' || !value.trim() || value.length > 100) ||
      !cities.includes(location) || typeof description !== 'string' || !description.trim() || description.length > 3000 ||
      !Number.isInteger(Number(year)) || Number(year) < 1886 || Number(year) > new Date().getFullYear() + 1 ||
      !Number.isInteger(Number(seating_capacity)) || Number(seating_capacity) < 1 ||
      !Number.isFinite(Number(pricePerDay)) || Number(pricePerDay) < 1) {
    return res.status(400).json({ success: false, message: 'Complete all car details with valid values.' })
  }
  const image = await uploadImage(req.file, 1280)
  await Car.create({ owner: req.user.id, brand, model, year, pricePerDay, category, transmission, fuel_type, seating_capacity, location, description, image })
  res.status(201).json({ success: true, message: 'Car added.' })
}

export async function getOwnerCars(req, res) {
  const cars = await Car.find({ owner: req.user.id }).sort({ createdAt: -1 })
  res.json({ success: true, cars })
}

export async function toggleCarAvailability(req, res) {
  const car = await Car.findOneAndUpdate({ _id: req.body?.carId ?? null, owner: req.user.id },
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }], { new: true })
  if (!car) return res.status(404).json({ success: false, message: 'Car not found.' })
  res.json({ success: true, message: 'Availability updated.' })
}

export async function deleteCar(req, res) {
  const car = await Car.findOneAndUpdate({ _id: req.body?.carId ?? null, owner: req.user.id }, { owner: null, isAvailable: false })
  if (!car) return res.status(404).json({ success: false, message: 'Car not found.' })
  res.json({ success: true, message: 'Car removed.' })
}

export async function getDashboardData(req, res) {
  const [totalCars, bookings] = await Promise.all([
    Car.countDocuments({ owner: req.user.id }),
    Booking.find({ owner: req.user.id }).populate('car').sort({ createdAt: -1 })
  ])
  const confirmed = bookings.filter(booking => booking.status === 'confirmed')
  const dashboardData = {
    totalCars,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter(booking => booking.status === 'pending').length,
    completedBookings: confirmed.length,
    recentBookings: bookings.slice(0, 3),
    monthlyRevenue: confirmed.reduce((sum, booking) => sum + booking.price, 0)
  }
  res.json({ success: true, dashboardData })
}

export async function updateUserImage(req, res) {
  const image = await uploadImage(req.file, 400)
  await User.updateOne({ _id: req.user.id }, { image })
  res.json({ success: true, image, message: 'Image updated.' })
}
