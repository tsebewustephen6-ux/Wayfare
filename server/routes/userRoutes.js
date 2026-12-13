import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { registerUser, loginUser, getUserData, getCars } from '../controllers/userController.js'

const router = Router()
router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/data', protect, getUserData)
router.get('/cars', getCars)
export default router
