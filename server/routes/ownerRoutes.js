import { Router } from 'express'
import { protect, requireOwner } from '../middleware/auth.js'
import upload, { uploadCars } from '../middleware/multer.js'
import { changeRoleToOwner, addCar, editCar, getOwnerCars, toggleCarAvailability, deleteCar, getDashboardData, updateUserImage } from '../controllers/ownerController.js'

const router = Router()
router.use(protect)
router.post('/change-role', changeRoleToOwner)
router.use(requireOwner)
router.post('/add-car', uploadCars, addCar)
router.put('/cars/:id', uploadCars, editCar)
router.get('/cars', getOwnerCars)
router.post('/toggle-car', toggleCarAvailability)
router.post('/delete-car', deleteCar)
router.get('/dashboard', getDashboardData)
router.post('/update-image', upload, updateUserImage)
export default router
