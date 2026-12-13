import mongoose from 'mongoose'

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model, required: true, index: true })
const schema = new mongoose.Schema({
  car: ref('Car'),
  user: ref('User'),
  owner: ref('User'),
  pickupDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  price: { type: Number, required: true, min: 1 }
}, { timestamps: true })

schema.index({ car: 1, pickupDate: 1, returnDate: 1, status: 1 })
export default mongoose.model('Booking', schema)
