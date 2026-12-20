import { Link, useParams } from 'react-router-dom'
import CarForm from '../../components/owner/CarForm'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { useOwnerData } from './useOwnerData'

export default function EditCar() {
  const { id } = useParams()
  const { value: cars, error, refresh } = useOwnerData('/api/owner/cars', 'cars')
  const car = cars?.find(item => item._id === id)
  return <><h1 className="mb-5 text-2xl font-extrabold">Edit Vehicle</h1>
    {error ? <p role="alert">{error} <button className="underline" onClick={() => refresh()}>Retry</button></p>
      : !cars ? <TableSkeleton /> : car ? <CarForm key={id} car={car} /> : <p>Vehicle not found. <Link to="/owner/manage-cars" className="underline">Back to Manage Fleet</Link></p>}
  </>
}
