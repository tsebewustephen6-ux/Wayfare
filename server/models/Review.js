import mongoose from 'mongoose'

const reference = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true })
export default mongoose.model('Review', new mongoose.Schema({
  car: { ...reference('Car'), index: true },
  booking: { ...reference('Booking'), unique: true },
  user: reference('User'),
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxLength: 1000 }
}, { timestamps: true }))
