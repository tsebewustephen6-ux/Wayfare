import Stripe from 'stripe'

export const stripeClient = () => process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null

export async function refundBooking(stripe, bookingId, paymentIntent) {
  if (!stripe || !paymentIntent) throw Object.assign(new Error('Online refunds are temporarily unavailable.'), { status: 503 })
  await stripe.refunds.create({ payment_intent: paymentIntent }, { idempotencyKey: 'wayfare-refund-' + bookingId })
}
