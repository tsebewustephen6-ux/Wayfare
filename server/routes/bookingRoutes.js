import { Router } from 'express'
import { protect, requireOwner } from '../middleware/auth.js'
import { checkAvailabilityOfCar, createBooking, getUserBookings, getOwnerBookings, changeBookingStatus } from '../controllers/bookingController.js'

const router = Router()
router.post('/check-availability', checkAvailabilityOfCar)
router.post('/create', protect, createBooking)
router.get('/user', protect, getUserBookings)
router.get('/owner', protect, requireOwner, getOwnerBookings)
router.post('/change-status', protect, requireOwner, changeBookingStatus)
export default router
