import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAppContext } from '../context/AppContext'
import CarCard from './CarCard'
import Title, { reveal } from './Title'
import Loader from './Loader'

export default function FeaturedSection() {
  const { cars, carsLoading, carsError } = useAppContext()
  return <section className="shell section featured">
    <Title title="Featured Vehicles" subTitle="Explore our selection of premium vehicles for your next trip." />
    {carsLoading ? <Loader /> : carsError ? <p className="empty">{carsError}</p> : cars.length ? <motion.div className="car-grid" {...reveal} initial={{ opacity: 0, y: 100 }} transition={{ duration: 1, delay: 0.5 }}>
      {cars.slice(0, 6).map((car, index) => <motion.div key={car._id} {...reveal} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: 'easeOut', delay: index * 0.08 }}><CarCard car={car} /></motion.div>)}
    </motion.div> : <p className="empty">No cars are currently listed.</p>}
    <motion.div className="center" {...reveal} transition={{ duration: 0.4, delay: 0.6 }}><Link to="/cars" className="button outline">Explore All Cars <ArrowRight size={18} /></Link></motion.div>
  </section>
}
