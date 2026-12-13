import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { pathToFileURL } from 'node:url'
import { connectDB } from './configs/db.js'
import userRouter from './routes/userRoutes.js'
import ownerRouter from './routes/ownerRoutes.js'
import bookingRouter from './routes/bookingRoutes.js'

const app = express()
app.disable('x-powered-by')
app.use(cors())
app.use(express.json({ limit: '32kb' }))
app.get('/', (_req, res) => res.send('Server is running'))
app.use('/api', async (_req, _res, next) => {
  await connectDB()
  next()
})
app.use('/api/user', userRouter)
app.use('/api/owner', ownerRouter)
app.use('/api/bookings', bookingRouter)
app.use((_req, res) => res.status(404).json({ success: false, message: 'Endpoint not found.' }))
app.use((error, _req, res, _next) => {
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'Email already registered.' })
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ success: false, message: 'Image must be 4 MB or smaller.' })
  const status = error.status ?? (['ValidationError', 'CastError', 'MulterError'].includes(error.name) ? 400 : 500)
  if (status === 500) console.error(error.name)
  res.status(status).json({ success: false, message: status === 500 ? 'Something went wrong. Please try again.' : error.message })
})

if (!process.env.VERCEL && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(process.env.PORT || 3000, () => console.log('Server is running'))
}
export default app
