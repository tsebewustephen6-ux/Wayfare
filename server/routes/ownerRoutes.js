import { Router } from 'express'
import { protect, requireOwner } from '../middleware/auth.js'
import upload from '../middleware/multer.js'
import { changeRoleToOwner, addCar, getOwnerCars, toggleCarAvailability, deleteCar, getDashboardData, updateUserImage } from '../controllers/ownerController.js'

const router = Router()
router.use(protect)
router.post('/change-role', changeRoleToOwner)
router.use(requireOwner)
router.post('/add-car', upload, addCar)
router.get('/cars', getOwnerCars)
router.post('/toggle-car', toggleCarAvailability)
router.post('/delete-car', deleteCar)
router.get('/dashboard', getDashboardData)
router.post('/update-image', upload, updateUserImage)
export default router
