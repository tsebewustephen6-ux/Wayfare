import { useState } from 'react'
import { Eye, EyeOff, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../../context/AppContext'
import Title from '../../components/owner/Title'
import Loader from '../../components/Loader'
import { useOwnerData } from './useOwnerData'

export default function ManageCars() {
  const { api, currency, fetchCars } = useAppContext()
  const { value: cars, error, refresh } = useOwnerData('/api/owner/cars', 'cars')
  const [busy, setBusy] = useState(false)

  async function update(action, carId) {
    if (action === 'delete-car' && !window.confirm('Remove this car from your listings?')) return
    setBusy(true)
    try {
      const { data } = await api.post('/api/owner/' + action, { carId })
      toast.success(data.message)
      await Promise.all([refresh(), fetchCars()])
    } catch (error) {
      notifyError(error)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <Title title="Manage Cars" subTitle="Review your listings, change availability, or remove a car." />
    {error ? <p role="alert">{error}</p> : !cars ? <Loader /> : <div className="table-wrap">
      <table><thead><tr><th>Car</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{cars.map(car => <tr key={car._id}>
          <td><div className="table-car"><img src={car.image} alt="" /><div><strong>{car.brand} {car.model}</strong><p>{car.seating_capacity} seats · {car.transmission}</p></div></div></td>
          <td>{car.category}</td><td>{currency}{car.pricePerDay}/day</td>
          <td><span className={'status ' + (car.isAvailable ? 'status-confirmed' : 'status-cancelled')}>{car.isAvailable ? 'Available' : 'Unavailable'}</span></td>
          <td><div className="table-actions">
            <button className="icon-button" disabled={busy} aria-label={car.isAvailable ? 'Make unavailable' : 'Make available'} onClick={() => update('toggle-car', car._id)}>{car.isAvailable ? <Eye size={20} /> : <EyeOff size={20} />}</button>
            <button className="icon-button delete" disabled={busy} aria-label={'Remove ' + car.brand + ' ' + car.model} onClick={() => update('delete-car', car._id)}><Trash2 size={19} /></button>
          </div></td>
        </tr>)}
        {!cars.length && <tr><td colSpan="5">You have no car listings yet.</td></tr>}</tbody>
      </table>
    </div>}
  </>
}
