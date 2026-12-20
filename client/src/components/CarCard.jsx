import { Link } from 'react-router-dom'
import { ArrowUpRight, Fuel, MapPin, Settings2, Users } from 'lucide-react'
import { useAppContext } from '../context/AppContext'

export default function CarCard({ car }) {
  const { currency } = useAppContext()
  const title = car.brand + ' ' + car.model
  return <Link to={'/car-details/' + car._id} className="panel group block overflow-hidden transition hover:border-border-strong hover:shadow-md">
    <div className="relative aspect-[16/10] overflow-hidden bg-surface-subtle">
      <img src={car.image} alt={title} loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-[1.03]" />
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs">Available</span>
      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs">{car.reviewCount ? <><span className="text-amber-star">★</span> {car.ratingAverage.toFixed(1)} ({car.reviewCount})</> : 'New'}</span>
    </div>
    <div className="p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-ink-muted">{car.year} · {car.category} · {car.location}</p>
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-ink-muted">{[[Users, car.seating_capacity + ' seats'], [Fuel, car.fuel_type], [Settings2, car.transmission], [MapPin, car.location]].map(([Icon, value]) => <span key={Icon.displayName || value} className="flex items-center gap-1.5"><Icon size={14} />{value}</span>)}</div>
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-border p-4 text-xs"><span><strong className="numbers text-sm">{currency}{car.pricePerDay}</strong> / day</span><span className="flex items-center gap-1">View details <ArrowUpRight size={14} /></span></div>
  </Link>
}
