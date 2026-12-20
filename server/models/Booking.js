import mongoose from 'mongoose'

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model, required: true, index: true })
const schema = new mongoose.Schema({
  car: ref('Car'),
  user: ref('User'),
  owner: ref('User'),
  pickupDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  days: { type: Number, required: true, min: 1 },
  basePrice: { type: Number, required: true, min: 1 },
  serviceFee: { type: Number, default: 0, min: 0 },
  paymentMethod: { type: String, enum: ['stripe', 'pay_at_pickup'], default: 'pay_at_pickup' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
  stripeSessionId: { type: String, default: '' },
  stripePaymentIntentId: { type: String, default: '' },
  cancelledBy: { type: String, enum: ['user', 'owner', ''], default: '' },
  cancelledAt: { type: Date, default: null },
  price: { type: Number, required: true, min: 1 }
}, { timestamps: true })

schema.index({ car: 1, status: 1, pickupDate: 1, returnDate: 1 })
export default mongoose.model('Booking', schema)
