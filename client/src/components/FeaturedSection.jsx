import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import CarCard from './CarCard'
import { CarCardSkeleton } from './ui/Skeleton'

export const marketplaceCategories = ['SUV', 'Sedan', 'Coupe', 'Convertible', 'Electric']
export default function FeaturedSection() {
  const { cars, carsLoading, carsError, fetchCars } = useAppContext()
  return <section className="mb-14 mt-7">
    <nav aria-label="Fleet categories" className="mb-5 flex gap-2 overflow-auto">
      <Link to="/cars" className="pill shrink-0 bg-ink text-white">All Fleet</Link>
      {marketplaceCategories.map(category => <Link className="pill shrink-0" key={category} to={'/cars?category=' + category}>{category}</Link>)}
    </nav>
    {carsError ? <p role="alert" className="panel p-5">{carsError} <button className="underline" onClick={fetchCars}>Retry</button></p> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {carsLoading ? Array.from({ length: 6 }, (_, i) => <CarCardSkeleton key={i} />) : cars.slice(0, 6).map(car => <CarCard key={car._id} car={car} />)}
      {!carsLoading && !cars.length && <p>No vehicles are currently listed.</p>}
    </div>}
  </section>
}
