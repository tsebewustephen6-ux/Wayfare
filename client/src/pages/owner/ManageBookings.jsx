import { useState } from 'react'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../../context/AppContext'
import Title from '../../components/owner/Title'
import Loader from '../../components/Loader'
import { Status, formatDay } from '../MyBookings'
import { useOwnerData } from './useOwnerData'

export default function ManageBookings() {
  const { currency, api } = useAppContext()
  const { value: bookings, error, refresh } = useOwnerData('/api/bookings/owner', 'bookings')
  const [busy, setBusy] = useState(false)

  async function changeStatus(bookingId, status) {
    if (status === 'pending') return
    setBusy(true)
    try {
      const { data } = await api.post('/api/bookings/change-status', { bookingId, status })
      toast.success(data.message)
      await refresh()
    } catch (error) {
      notifyError(error)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <Title title="Manage Bookings" subTitle="Review, confirm or cancel your car reservations." />
    {error ? <p role="alert">{error}</p> : !bookings ? <Loader /> : <div className="table-wrap">
      <table><thead><tr><th>Car</th><th>Date Range</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
        <tbody>{bookings.map(booking => <tr key={booking._id}>
          <td>{booking.car ? <div className="table-car"><img src={booking.car.image} alt="" /><strong>{booking.car.brand} {booking.car.model}</strong></div> : 'Car unavailable'}</td>
          <td>{formatDay(booking.pickupDate)} – {formatDay(booking.returnDate)}</td>
          <td>{currency}{booking.price}</td><td>Offline</td>
          <td>{booking.status === 'pending' ?
            <select aria-label="Change booking status" value={booking.status} disabled={busy} onChange={event => changeStatus(booking._id, event.target.value)}>
              <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
            </select> : <Status status={booking.status} />}</td>
        </tr>)}
        {!bookings.length && <tr><td colSpan="5">You have no bookings yet.</td></tr>}</tbody>
      </table>
    </div>}
  </>
}
