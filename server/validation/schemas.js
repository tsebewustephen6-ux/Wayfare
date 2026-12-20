import { z } from 'zod'
import { CATEGORIES, TRANSMISSIONS, FUEL_TYPES, CITIES, CAR_FEATURES } from '../configs/constants.js'

const label = z.string().trim().min(1).max(100)
const email = z.email().trim().toLowerCase().max(254)
const loginId = z.string().trim().toLowerCase().pipe(z.union([z.email().max(254), z.literal('admin')]))
const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier')
const dates = { pickupDate: z.iso.date(), returnDate: z.iso.date() }
export const login = z.strictObject({ email: loginId, password: z.string().min(1).max(72) })
export const register = z.strictObject({ email, name: label, password: z.string().min(8).max(72), phone: z.string().trim().max(40).optional() })
export const availability = z.strictObject({ ...dates, location: z.enum(CITIES).optional() })
export const booking = z.strictObject({ ...dates, car: id, paymentMethod: z.enum(['stripe', 'pay_at_pickup']).default('pay_at_pickup') })
export const cancel = z.strictObject({ bookingId: id })
export const changeStatus = cancel.extend({ status: z.enum(['confirmed', 'cancelled']) })
export const newsletter = z.strictObject({ email })
export const review = z.strictObject({ bookingId: id, car: id.optional(), rating: z.number().int().min(1).max(5), comment: z.string().trim().min(1).max(1000) })
export const car = z.strictObject({
  brand: label, model: label, year: z.coerce.number().int().min(1886).max(new Date().getFullYear() + 1),
  pricePerDay: z.coerce.number().min(1).max(100000), category: z.enum(CATEGORIES),
  transmission: z.enum(TRANSMISSIONS), fuel_type: z.enum(FUEL_TYPES),
  seating_capacity: z.coerce.number().int().min(1).max(30), location: z.enum(CITIES),
  description: z.string().trim().min(1).max(3000), features: z.array(z.enum(CAR_FEATURES)).max(CAR_FEATURES.length).default([]),
  existingImages: z.array(z.url()).max(5).optional()
})

export function parse(schema, input) {
  const result = schema.safeParse(input)
  if (!result.success) {
    const message = result.error.issues.map(issue => [issue.path.join('.'), issue.message].filter(Boolean).join(': ')).join('. ')
    throw Object.assign(new Error(message), { status: 400 })
  }
  return result.data
}

export const validate = schema => (req, _res, next) => {
  req.body = parse(schema, req.body)
  next()
}
