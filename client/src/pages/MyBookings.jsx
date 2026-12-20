import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../context/AppContext'
import Badge from '../components/ui/Badge'
import ConfirmModal from '../components/ui/ConfirmModal'
import { Modal } from '../components/ui/Modal'
import { TableSkeleton } from '../components/ui/Skeleton'
import { dateKey, dateLabel } from '../components/ui/RangeCalendar'

export default function MyBookings() {
  const { api, user, authReady, setShowLogin, currency } = useAppContext()
  const [params, setParams] = useSearchParams()
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [action, setAction] = useState(null)
  const [busy, setBusy] = useState(false)
  const [rating, setRating] = useState(5)
  const notified = useRef('')
  const load = useCallback(async (signal) => {
    try { const { data } = await api.get('/api/bookings/user', { signal }); setBookings(data.bookings); setError('') }
    catch (failure) { if (!signal?.aborted) setError(failure.response?.data?.message || 'Could not load your reservations.') }
  }, [api])
  useEffect(() => {
    if (!user) { setBookings(null); return }
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [user, load])
  useEffect(() => {
    const payment = params.get('payment')
    const booked = params.get('booked')
    if (!payment && !booked) { notified.current = ''; return }
    if (notified.current === params.toString()) return
    notified.current = params.toString()
    if (payment === 'success') toast.success('Checkout complete. Payment status updates after confirmation.')
    else if (payment === 'cancelled') toast('Checkout was cancelled. You can cancel the pending reservation below.')
    else if (booked === 'true') toast.success('Reservation requested.')
    const next = new URLSearchParams(params)
    next.delete('payment')
    next.delete('booked')
    setParams(next, { replace: true })
  }, [params, setParams])
  async function submit(event) {
    event?.preventDefault()
    setBusy(true)
    try {
      if (action.type === 'cancel') {
        await api.post('/api/bookings/cancel', { bookingId: action.booking._id })
        toast.success('Reservation cancelled.')
      } else {
        const comment = new FormData(event.currentTarget).get('comment')
        await api.post('/api/reviews', { bookingId: action.booking._id, rating, comment })
        toast.success('Review submitted.')
      }
      setAction(null)
      await load()
    } catch (error) { notifyError(error) } finally { setBusy(false) }
  }
  return <main className="shell min-h-[60vh] py-9">
    <h1 className="editorial mb-6 text-4xl">My Bookings</h1>
    {!authReady || user && !bookings && !error ? <TableSkeleton /> : !user ? <div className="panel p-6"><p className="mb-3">Sign in to view reservations.</p><button className="primary" onClick={() => setShowLogin(true)}>Sign In</button></div> : error ? <p role="alert">{error} <button className="underline" onClick={() => load()}>Retry</button></p> : !bookings.length ? <div className="panel p-6">No reservations yet. <Link to="/cars" className="underline">Explore the fleet</Link></div> : <div className="grid gap-4">{bookings.map(booking => {
      const { car, status } = booking
      const cancellable = status === 'pending' || status === 'confirmed' && booking.pickupDate.slice(0, 10) > dateKey(new Date())
      return <article key={booking._id} className="panel grid gap-4 p-4 sm:grid-cols-[10rem_1fr_auto] sm:items-center">
        {car?.image ? <img src={car.image} alt="" className="aspect-[16/10] w-full rounded-xl object-cover" /> : <div className="aspect-[16/10] rounded-xl bg-surface-subtle" />}
        <div className="space-y-2"><h2 className="font-bold">{car ? car.brand + ' ' + car.model : 'Vehicle listing removed'}</h2><p className="numbers text-xs text-ink-muted">{dateLabel(booking.pickupDate)} – {dateLabel(booking.returnDate)}</p>{car && <p className="text-xs text-ink-muted">{car.location}</p>}
          <div className="flex flex-wrap gap-2"><Badge status={status} /><Badge status={booking.paymentStatus || 'unpaid'}>{(booking.paymentStatus ?? 'unpaid') === 'unpaid' && booking.paymentMethod !== 'stripe' ? 'Pay at Pickup' : undefined}</Badge></div>
        </div>
        <div className="space-y-2 text-sm sm:text-right"><p className="numbers font-semibold">{currency}{Number(booking.price).toFixed(2)}</p>{booking.basePrice != null && <p className="numbers text-xs text-ink-muted">{currency}{booking.basePrice.toFixed(2)} + {currency}{(booking.serviceFee || 0).toFixed(2)} fee</p>}
          <div className="flex flex-wrap gap-2 sm:justify-end">{cancellable && <button className="pill" onClick={() => setAction({ type: 'cancel', booking })}>Cancel Booking</button>}{['confirmed', 'completed'].includes(status) && !booking.hasReview && <button className="pill" onClick={() => { setRating(5); setAction({ type: 'review', booking }) }}>Leave a Review</button>}</div>
        </div>
      </article>
    })}</div>}
    {action?.type === 'cancel' && <ConfirmModal title="Cancel this booking?" description="The dates will be released. Any eligible online payment will be refunded." variant="danger" confirmLabel="Cancel Booking" onClose={() => setAction(null)} onConfirm={() => submit()} busy={busy} />}
    {action?.type === 'review' && <Modal title="Leave a Review" onClose={() => setAction(null)}><form onSubmit={submit} className="grid gap-4">
      <fieldset><legend className="text-sm">Rating</legend><div className="flex gap-2">{[1, 2, 3, 4, 5].map(stars => <button type="button" key={stars} aria-label={stars + ' stars'} aria-pressed={rating === stars} onClick={() => setRating(stars)} className={'text-3xl ' + (stars <= rating ? 'text-amber-star' : 'text-border-strong')}>★</button>)}</div></fieldset>
      <label className="grid gap-1 text-sm">Your review<textarea name="comment" className="field" rows={4} maxLength={1000} required /></label><button disabled={busy} className="primary">{busy ? 'Submitting…' : 'Submit Review'}</button>
    </form></Modal>}
  </main>
}
