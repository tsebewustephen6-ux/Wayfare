import mongoose from 'mongoose'

const text = { type: String, required: true, trim: true }
const positive = { type: Number, required: true, min: 1 }
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  brand: text,
  model: text,
  image: text,
  images: { type: [String], default: [], validate: value => value.length <= 5 },
  features: { type: [String], default: [] },
  ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 },
  tripCount: { type: Number, default: 0, min: 0 },
  year: positive,
  category: text,
  seating_capacity: positive,
  fuel_type: text,
  transmission: text,
  pricePerDay: positive,
  location: text,
  description: text,
  isAvailable: { type: Boolean, default: true },
  isDemo: { type: Boolean, default: false },
  bookingRevision: { type: Number, default: 0, select: false }
}, { timestamps: true })

schema.index({ isAvailable: 1, location: 1 })
schema.index({ category: 1, pricePerDay: 1 })
schema.index({ brand: 'text', model: 'text', description: 'text', features: 'text' })
export default mongoose.model('Car', schema)
