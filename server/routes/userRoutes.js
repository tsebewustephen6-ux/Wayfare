import { withDatabase } from '../configs/db.js'
import { login, register, validate } from '../validation/schemas.js'
import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { registerUser, loginUser, getUserData, getCars, getCar } from '../controllers/userController.js'

const router = Router()
router.post('/register', validate(register), withDatabase, registerUser)
router.post('/login', validate(login), withDatabase, loginUser)
router.get('/data', protect, getUserData)
router.get('/cars', withDatabase, getCars)
router.get('/cars/:id', withDatabase, getCar)
export default router
