import { mailingList, reviews, stripeWebhook } from './routes/integrationRoutes.js'
import 'dotenv/config'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import express from 'express'
import { pathToFileURL } from 'node:url'
import userRouter from './routes/userRoutes.js'
import ownerRouter from './routes/ownerRoutes.js'
import bookingRouter from './routes/bookingRoutes.js'

const app = express()
app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    const configured = process.env.CLIENT_URL ?? (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173')
    callback(null, !origin || configured.split(',').map(value => value.trim()).includes(origin))
  }
}))
const limits = { windowMs: 15 * 60 * 1000, skip: () => process.env.NODE_ENV === 'test', standardHeaders: 'draft-8', legacyHeaders: false }
app.use('/api', rateLimit({ ...limits, limit: 300 }))
app.use(['/api/user/login', '/api/user/register'], rateLimit({ ...limits, limit: 25 }))
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook)
app.get('/api/payments/config', (_req, res) => res.json({ success: true, stripeEnabled: Boolean(process.env.STRIPE_SECRET_KEY) }))
app.use(express.json({ limit: '32kb' }))
app.get('/', (_req, res) => res.send('Server is running'))
app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok' }))
app.use('/api/newsletter', mailingList)
app.use('/api/user', userRouter)
app.use('/api/owner', ownerRouter)
app.use('/api/bookings', bookingRouter)
app.use('/api/reviews', reviews)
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
