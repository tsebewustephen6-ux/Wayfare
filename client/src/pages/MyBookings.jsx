import { useEffect, useState } from 'react'
import { CalendarDays, MapPin } from 'lucide-react'
import { motion } from 'motion/react'
import Title, { reveal } from '../components/Title'
import Loader from '../components/Loader'
import { useAppContext } from '../context/AppContext'

export const formatDay = date => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))
export const Status = ({ status }) => <span className={'status status-' + status}>{status}</span>

export default function MyBookings() {
  const { api, user, authReady, currency, setShowLogin } = useAppContext()
  const [result, setResult] = useState(null)
  const userId = user?._id
  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    api.get('/api/bookings/user', { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setResult({ userId, bookings: data.bookings })
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ userId, error: error.response?.data?.message || error.message })
    })
    return () => controller.abort()
  }, [api, userId])

  return <main className="shell section bookings-page">
    <Title title="My Bookings" subTitle="View and manage your car rental bookings." />
    {!authReady ? <Loader /> : !userId ? <div className="empty"><button className="button" onClick={() => setShowLogin(true)}>Log in to view bookings</button></div> :
      result?.userId !== userId ? <Loader /> : result.error ? <p className="empty">{result.error}</p> :
      !result.bookings.length ? <p className="empty">You have no bookings yet.</p> :
      result.bookings.map((booking, index) => <motion.article className="booking-card" key={booking._id} {...reveal} transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.09 }}>
        {booking.car && <img src={booking.car.image} alt={booking.car.brand + ' ' + booking.car.model} />}
        <div className="booking-summary">
          <div className="booking-badges"><span>Booking #{index + 1}</span><Status status={booking.status} /></div>
          <h3>{booking.car ? booking.car.brand + ' ' + booking.car.model : 'Car unavailable'}</h3>
          {booking.car && <p>{booking.car.year} · {booking.car.category}</p>}
          <p><CalendarDays size={17} />{formatDay(booking.pickupDate)} – {formatDay(booking.returnDate)}</p>
          {booking.car && <p><MapPin size={17} />{booking.car.location}</p>}
        </div>
        <div className="booking-total"><span>Total Price</span><strong>{currency}{booking.price}</strong><small>Booked {formatDay(booking.createdAt)}</small></div>
      </motion.article>)}
  </main>
}
