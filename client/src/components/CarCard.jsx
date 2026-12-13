import { Link } from 'react-router-dom'
import { Fuel, MapPin, Users, Settings2 } from 'lucide-react'
import { useAppContext } from '../context/AppContext'

export const specs = car => [[Users, car.seating_capacity + ' seats'], [Fuel, car.fuel_type], [Settings2, car.transmission], [MapPin, car.location]]

export default function CarCard({ car }) {
  const { currency } = useAppContext()
  return <Link className="car-card" to={'/car-details/' + car._id}>
    <div className="car-photo">
      <img src={car.image} alt={car.brand + ' ' + car.model} loading="lazy" />
      {car.isAvailable && <span className="availability">Available Now</span>}
      <span className="price">{currency}{car.pricePerDay} <small>/ day</small></span>
    </div>
    <div className="car-info">
      <h3>{car.brand} {car.model}</h3><p>{car.category} · {car.year}</p>
      <div className="specs">{specs(car).map(([Icon, label], index) => <span key={index}><Icon size={17} />{label}</span>)}</div>
    </div>
  </Link>
}
