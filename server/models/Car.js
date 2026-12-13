import mongoose from 'mongoose'

const text = { type: String, required: true, trim: true }
const positive = { type: Number, required: true, min: 1 }
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  brand: text,
  model: text,
  image: text,
  year: positive,
  category: text,
  seating_capacity: positive,
  fuel_type: text,
  transmission: text,
  pricePerDay: positive,
  location: text,
  description: text,
  isAvailable: { type: Boolean, default: true },
  bookingRevision: { type: Number, default: 0, select: false }
}, { timestamps: true })

schema.index({ isAvailable: 1, location: 1 })
export default mongoose.model('Car', schema)
