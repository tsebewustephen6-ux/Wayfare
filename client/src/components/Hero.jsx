import { useState } from 'react'
import { motion } from 'motion/react'
import { Search, MapPin } from 'lucide-react'
import { assets, cityList } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import DateFields from './DateFields'

export default function Hero() {
  const [pickupLocation, setPickupLocation] = useState('')
  const { navigate, setPickupDate, setReturnDate } = useAppContext()
  const entrance = (delay, y) => ({ initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay } })
  return <motion.section className="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
    <div className="shell hero-inner">
      <motion.h1 {...entrance(0.2, 50)}>Luxury Cars on Rent</motion.h1>
      <motion.form className="search-form" {...entrance(0.35, 50)} initial={{ opacity: 0, y: 50, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} onSubmit={event => {
        event.preventDefault()
        const dates = new FormData(event.currentTarget)
        const pickupDate = dates.get('pickupDate')
        const returnDate = dates.get('returnDate')
        setPickupDate(pickupDate)
        setReturnDate(returnDate)
        navigate('/cars?' + new URLSearchParams({ pickupLocation, pickupDate, returnDate }))
      }}>
        <label className="location-field"><span><MapPin size={16} /> Pickup Location</span>
          <select required aria-label="Pickup Location" value={pickupLocation} onChange={event => setPickupLocation(event.target.value)}>
            <option value="">Select a location</option>{cityList.map(city => <option key={city}>{city}</option>)}
          </select>
        </label>
        <DateFields />
        <motion.button className="button" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}><Search size={18} />Search</motion.button>
      </motion.form>
      <motion.img className="hero-car" src={assets.hero} alt="Blue luxury sedan" {...entrance(0.5, 100)} fetchPriority="high" />
    </div>
  </motion.section>
}
