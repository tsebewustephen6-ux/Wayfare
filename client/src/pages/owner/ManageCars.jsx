import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import ConfirmModal from '../../components/ui/ConfirmModal'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { useOwnerData } from './useOwnerData'

export default function ManageCars() {
  const { api, currency, fetchCars } = useAppContext()
  const { value: cars, error, refresh } = useOwnerData('/api/owner/cars', 'cars')
  const [search, setSearch] = useState('')
  const [remove, setRemove] = useState(null)
  const [busy, setBusy] = useState(false)

  async function update(action, carId) {
    setBusy(true)
    try {
      const { data } = await api.post('/api/owner/' + action, { carId })
      toast.success(data.message)
      setRemove(null)
      await Promise.all([refresh(), fetchCars()])
    } catch (error) { notifyError(error) } finally { setBusy(false) }
  }

  const filtered = cars?.filter(car => [car.brand, car.model, car.year, car.category, car.location].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <h1 className="mb-5 text-2xl font-extrabold">Manage Fleet</h1>
    {error ? <p role="alert">{error} <button className="underline" onClick={() => refresh()}>Retry</button></p> : !cars ? <TableSkeleton /> : <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
      <div className="p-4"><input className="field max-w-sm" type="search" aria-label="Search your fleet" placeholder="Search your fleet…" value={search} onChange={event => setSearch(event.target.value)} /></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[770px] text-left text-xs">
        <thead className="border-y border-[#E5E7EB] bg-[#F8F9FA] text-ink-muted"><tr>{['Vehicle', 'Category', 'Location', 'Daily rate', 'Rating', 'Availability', 'Actions'].map(title => <th key={title} scope="col" className="px-4 py-3 font-medium">{title}</th>)}</tr></thead>
        <tbody className="divide-y divide-[#E5E7EB]">{filtered.map(car => <tr key={car._id}>
          <td className="px-4 py-3"><div className="flex items-center gap-2"><img src={car.image} alt="" className="h-9 w-13 rounded-md object-cover" /><div><strong>{car.brand} {car.model}</strong><p className="numbers text-ink-muted">{car.year}</p></div></div></td>
          <td className="px-4 py-3">{car.category}</td><td className="px-4 py-3">{car.location}</td><td className="numbers whitespace-nowrap px-4 py-3">{currency}{Number(car.pricePerDay).toFixed(2)}</td>
          <td className="numbers whitespace-nowrap px-4 py-3">{car.reviewCount ? <><span className="text-amber-star">★</span> {car.ratingAverage.toFixed(1)}</> : '—'}</td>
          <td className="px-4 py-3"><Badge status={car.isAvailable ? 'confirmed' : 'unpaid'}>{car.isAvailable ? 'Available' : 'Unavailable'}</Badge></td>
          <td className="px-4 py-3"><div className="flex items-center gap-1.5">
            <button className="pill whitespace-nowrap" disabled={busy} onClick={() => update('toggle-car', car._id)}>{car.isAvailable ? 'Pause listing' : 'Make available'}</button>
            <Link className="pill" to={'/owner/edit-car/' + car._id}>Edit</Link><button className="pill text-danger" disabled={busy} onClick={() => setRemove(car)}>Remove</button>
          </div></td>
        </tr>)}</tbody>
      </table></div>
      {!filtered.length && <p className="p-5 text-sm text-ink-muted">{search ? 'No vehicles match your search.' : 'Your fleet is empty.'}</p>}
    </section>}
    {remove && <ConfirmModal title={'Remove ' + remove.brand + ' ' + remove.model + '?'} description="The vehicle will be removed from the marketplace. Its reservations will stay in your booking history." variant="danger" confirmLabel="Remove vehicle" busy={busy} onClose={() => setRemove(null)} onConfirm={() => update('delete-car', remove._id)} />}
  </>
}
