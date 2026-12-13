import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { motion } from 'motion/react'
import toast from 'react-hot-toast'
import { features } from '../assets/assets'
import { specs } from '../components/CarCard'
import DateFields from '../components/DateFields'
import Loader from '../components/Loader'
import { reveal } from '../components/Title'
import { notifyError, useAppContext } from '../context/AppContext'

export default function CarDetails() {
  const { id } = useParams()
  const { cars, carsLoading, carsError, api, currency, user, setShowLogin, setPickupDate, setReturnDate, navigate } = useAppContext()
  const [busy, setBusy] = useState(false)
  const car = cars.find(item => item._id === id)

  async function book(event) {
    event.preventDefault()
    const dates = new FormData(event.currentTarget)
    const pickupDate = dates.get('pickupDate')
    const returnDate = dates.get('returnDate')
    setPickupDate(pickupDate)
    setReturnDate(returnDate)
    if (!user) return setShowLogin(true)
    setBusy(true)
    try {
      const { data } = await api.post('/api/bookings/create', { car: id, pickupDate, returnDate })
      toast.success(data.message)
      navigate('/my-bookings')
    } catch (error) {
      notifyError(error)
    } finally {
      setBusy(false)
    }
  }

  if (carsLoading && !car) return <Loader />
  return <main className="shell details">
    <Link to="/cars" className="back-link"><ArrowLeft size={18} />Back to All Cars</Link>
    {!car ? <p className="empty">{carsError || 'This car is unavailable.'}</p> : <div className="details-grid">
      <motion.article {...reveal}>
        <motion.img className="detail-photo" src={car.image} alt={car.brand + ' ' + car.model} {...reveal} />
        <motion.h1 {...reveal}>{car.brand} {car.model}</motion.h1>
        <p>{car.category} · {car.year}</p>
        <motion.div className="detail-specs" {...reveal}>{specs(car).map(([Icon, label], index) => <div key={index}><Icon size={22} />{label}</div>)}</motion.div>
        <h2>Description</h2><p>{car.description}</p>
        <h2>Features</h2><ul className="feature-list">{features.map(feature => <li key={feature}><Check size={19} />{feature}</li>)}</ul>
      </motion.article>
      <motion.form className="booking-form" onSubmit={book} {...reveal} initial={{ opacity: 0, x: 25 }} whileInView={{ opacity: 1, x: 0 }}>
        <div className="daily-rate"><strong>{currency}{car.pricePerDay}</strong><span>per day</span></div>
        <DateFields />
        <button className="button" disabled={busy}>{busy ? 'Booking…' : 'Book Now'}</button>
        <p>No credit card required to reserve.</p>
      </motion.form>
    </div>}
  </main>
}
