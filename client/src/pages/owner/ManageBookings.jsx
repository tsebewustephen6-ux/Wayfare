import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../../context/AppContext'
import { TableSkeleton } from '../../components/ui/Skeleton'
import ConfirmModal from '../../components/ui/ConfirmModal'
import BookingTable from '../../components/owner/BookingTable'
import { useOwnerData } from './useOwnerData'

const tabs = ['all', 'pending', 'confirmed', 'cancelled']

export default function ManageBookings() {
  const { currency, api } = useAppContext()
  const { value: bookings, error, refresh } = useOwnerData('/api/bookings/owner', 'bookings')
  const [params, setParams] = useSearchParams()
  const [busy, setBusy] = useState(false)
  const [cancel, setCancel] = useState(null)
  const filter = tabs.includes(params.get('status')) ? params.get('status') : 'all'
  async function update(booking, status) {
    setBusy(true)
    try {
      await api.post('/api/bookings/change-status', { bookingId: booking._id, status })
      toast.success(status === 'confirmed' ? 'Booking confirmed.' : 'Booking cancelled.')
      setCancel(null)
      await refresh()
    } catch (error) { notifyError(error) } finally { setBusy(false) }
  }
  return <>
    <h1 className="mb-5 text-2xl font-extrabold">Manage Bookings</h1>
    {error ? <p role="alert">{error} <button className="underline" onClick={() => refresh()}>Retry</button></p> : !bookings ? <TableSkeleton /> : <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
      <div className="flex flex-wrap gap-2 p-4" aria-label="Filter by status">{tabs.map(status => <button key={status} className={'pill capitalize ' + (status === filter ? 'bg-ink text-white' : '')} aria-pressed={status === filter} onClick={() => setParams(status === 'all' ? {} : { status })}>{status} <span className="numbers ml-1.5">{status === 'all' ? bookings.length : bookings.filter(item => item.status === status).length}</span></button>)}</div>
      <BookingTable bookings={bookings.filter(booking => filter === 'all' || booking.status === filter)} currency={currency} actions={booking => booking.status === 'pending' ? <div className="flex gap-1.5">
        {(booking.paymentMethod !== 'stripe' || booking.paymentStatus === 'paid') && <button type="button" className="pill" disabled={busy} onClick={() => update(booking, 'confirmed')}>Confirm</button>}
        <button type="button" className="pill text-danger" disabled={busy} onClick={() => setCancel(booking)}>Cancel</button>
      </div> : null} />
    </section>}
    {cancel && <ConfirmModal title="Cancel this reservation?" description={cancel.paymentStatus === 'paid' ? 'The dates will be released and the online payment refunded.' : 'The dates will be available for a new reservation.'} confirmLabel="Cancel Booking" variant="danger" busy={busy} onClose={() => setCancel(null)} onConfirm={() => update(cancel, 'cancelled')} />}
  </>
}
