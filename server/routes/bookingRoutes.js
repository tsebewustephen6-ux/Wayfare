import { withDatabase } from '../configs/db.js'
import { availability, booking, cancel, changeStatus, validate } from '../validation/schemas.js'
import { Router } from 'express'
import { protect, requireOwner } from '../middleware/auth.js'
import { checkAvailabilityOfCar, createBooking, getUserBookings, getOwnerBookings, changeBookingStatus, cancelBooking } from '../controllers/bookingController.js'

const router = Router()
router.post('/check-availability', validate(availability), withDatabase, checkAvailabilityOfCar)
router.post('/create', protect, validate(booking), createBooking)
router.get('/user', protect, getUserBookings)
router.get('/owner', protect, requireOwner, getOwnerBookings)
router.post('/change-status', protect, requireOwner, validate(changeStatus), changeBookingStatus)
router.post('/cancel', protect, validate(cancel), cancelBooking)
export default router
