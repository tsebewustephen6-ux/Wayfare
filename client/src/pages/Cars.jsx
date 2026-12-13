import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { motion } from 'motion/react'
import toast from 'react-hot-toast'
import Title, { reveal } from '../components/Title'
import CarCard from '../components/CarCard'
import Loader from '../components/Loader'
import { notifyError, useAppContext } from '../context/AppContext'

export default function Cars() {
  const [params] = useSearchParams()
  const [input, setInput] = useState('')
  const [results, setResults] = useState(null)
  const { api, cars, carsLoading, carsError, setPickupDate, setReturnDate } = useAppContext()
  const pickupLocation = params.get('pickupLocation')
  const pickupDate = params.get('pickupDate')
  const returnDate = params.get('returnDate')
  const isSearch = Boolean(pickupLocation && pickupDate && returnDate)
  const searchKey = params.toString()

  useEffect(() => {
    if (!isSearch) return
    const controller = new AbortController()
    setPickupDate(pickupDate)
    setReturnDate(returnDate)
    api.post('/api/bookings/check-availability', { location: pickupLocation, pickupDate, returnDate }, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        setResults({ key: searchKey, cars: data.availableCars })
        if (!data.availableCars.length) toast.error('No cars available for the selected location and dates.')
      }).catch(error => {
        if (controller.signal.aborted) return
        setResults({ key: searchKey, cars: [], error: error.response?.data?.message || error.message })
        notifyError(error)
      })
    return () => controller.abort()
  }, [api, isSearch, pickupLocation, pickupDate, returnDate, searchKey, setPickupDate, setReturnDate])

  const base = isSearch ? results?.cars ?? [] : cars
  const loading = isSearch ? results?.key !== searchKey : carsLoading
  const error = isSearch ? results?.error : carsError
  const filtered = base.filter(car => [car.brand, car.model, car.category, car.transmission]
    .some(value => value.toLowerCase().includes(input.trim().toLowerCase())))

  return <main>
    <div className="page-heading"><Title title="Available Cars" subTitle="Browse our selection of vehicles and find the right car for your trip." />
      <motion.label className="listing-search" {...reveal}><Search size={20} /><input aria-label="Search cars" placeholder="Search by make, model, or features" value={input} onChange={event => setInput(event.target.value)} /><SlidersHorizontal size={20} /></motion.label>
    </div>
    <section className="shell car-results">
      {loading ? <Loader /> : error ? <p className="empty">{error}</p> : <>
        <motion.p className="result-count" {...reveal}>Showing {filtered.length} {filtered.length === 1 ? 'car' : 'cars'}</motion.p>
        <div className="car-grid">{filtered.map((car, index) => <motion.div key={car._id} {...reveal} transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.07 }}><CarCard car={car} /></motion.div>)}</div>
        {!filtered.length && <p className="empty">No cars match your search.</p>}
      </>}
    </section>
  </main>
}
