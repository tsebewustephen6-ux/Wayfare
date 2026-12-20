import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { differenceInCalendarDays } from 'date-fns'
import { Fuel, MapPin, Settings2, Users } from 'lucide-react'
import { notifyError, useAppContext } from '../context/AppContext'
import RangeCalendar, { dateKey } from '../components/ui/RangeCalendar'
import { CarDetailsSkeleton } from '../components/ui/Skeleton'

export default function CarDetails() {
  const { id } = useParams()
  return <Vehicle key={id} id={id} />
}

function Vehicle({ id }) {
  const { api, currency, navigate, user, setShowLogin } = useAppContext()
  const [data, setData] = useState()
  const [error, setError] = useState('')
  const [photo, setPhoto] = useState(0)
  const [range, setRange] = useState()
  const [stripe, setStripe] = useState(false)
  const [busy, setBusy] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('pay_at_pickup')
  useEffect(() => {
    const controller = new AbortController()
    api.get('/api/user/cars/' + id, { signal: controller.signal }).then(response => setData(response.data)).catch(error => {
      if (!controller.signal.aborted) setError(error.response?.data?.message || 'Vehicle details are temporarily unavailable.')
    })
    api.get('/api/payments/config', { signal: controller.signal }).then(({ data }) => setStripe(data.stripeEnabled)).catch(() => {})
    return () => controller.abort()
  }, [api, id])
  if (error) return <main className="shell py-12"><p role="alert">{error}</p><Link to="/cars" className="mt-4 inline-block underline">Back to Fleet</Link></main>
  if (!data) return <CarDetailsSkeleton />
  const { car, reviews, bookedRanges } = data
  const photos = car.images?.length ? car.images : [car.image]
  const days = range?.from && range?.to ? differenceInCalendarDays(range.to, range.from) : 0
  const base = Math.round(car.pricePerDay * days * 100)
  const fee = Math.round(base / 10)
  const money = cents => currency + (cents / 100).toFixed(2)
  const ownCar = Boolean(user && user._id === car.owner?._id)
  async function reserve(event) {
    event.preventDefault()
    if (!user) return setShowLogin(true)
    setBusy(true)
    try {
      const { data } = await api.post('/api/bookings/create', { car: id, pickupDate: dateKey(range.from), returnDate: dateKey(range.to), paymentMethod })
      if (data.checkoutUrl) window.location.assign(data.checkoutUrl)
      else navigate('/my-bookings?booked=true')
    } catch (error) { notifyError(error) } finally { setBusy(false) }
  }
  return <main className="shell py-8">
    <Link to="/cars" className="text-sm text-ink-muted">← Back to Fleet</Link>
    <h1 className="editorial mt-4 text-4xl sm:text-5xl">{car.brand} {car.model}</h1>
    <p className="mb-5 mt-2 text-sm text-ink-muted">{car.year} · {car.category} · {car.location}{!!car.reviewCount && <> · <span className="text-amber-star">★</span> {car.ratingAverage.toFixed(1)} ({car.reviewCount})</>}</p>
    <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
      <div className="space-y-6">
        <div>
          <img src={photos[photo]} alt={car.brand + ' ' + car.model} className="aspect-[16/10] w-full rounded-2xl border border-border bg-surface-subtle object-cover" />
          {photos.length > 1 && <div className="mt-2 flex gap-2">{photos.map((src, index) => <button key={src + index} aria-label={'View photo ' + (index + 1)} aria-pressed={photo === index} onClick={() => setPhoto(index)} className={'overflow-hidden rounded-lg border-2 ' + (photo === index ? 'border-ink' : 'border-transparent')}><img alt="" src={src} className="h-14 w-20 object-cover" /></button>)}</div>}
        </div>
        {car.owner && <section className="panel flex items-center gap-3 p-4">{car.owner.image ? <img src={car.owner.image} alt="" className="size-10 rounded-full object-cover" /> : <span className="grid size-10 place-items-center rounded-full bg-surface-subtle">{car.owner.name[0]}</span>}<div><h2 className="font-semibold">Hosted by {car.owner.name}</h2><p className="text-xs text-ink-muted">Verified Host</p></div></section>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[[Users, car.seating_capacity + ' seats'], [Fuel, car.fuel_type], [Settings2, car.transmission], [MapPin, car.location]].map(([Icon, text]) => <div key={text} className="panel grid gap-2 p-3 text-sm"><Icon size={16} />{text}</div>)}</div>
        <section><h2 className="mb-2 text-lg font-bold">About this vehicle</h2><p className="whitespace-pre-wrap text-sm text-ink-muted">{car.description}</p></section>
        {!!car.features?.length && <section><h2 className="mb-2 text-lg font-bold">Features</h2><ul className="grid grid-cols-2 gap-2">{car.features.map(feature => <li key={feature} className="panel p-3 text-sm">{feature}</li>)}</ul></section>}
        <section className="space-y-3"><h2 className="text-lg font-bold">Verified reviews</h2>
          {!reviews.length && <p className="text-sm text-ink-muted">No reviews yet.</p>}
          {!!reviews.length && <div className="panel space-y-1 p-4">{[5, 4, 3, 2, 1].map(stars => { const count = reviews.filter(review => review.rating === stars).length; return <div key={stars} className="grid grid-cols-[3rem_1fr_2rem] items-center gap-2 text-xs"><span>{stars} stars</span><progress className="w-full accent-amber-star" max={reviews.length} value={count} aria-label={stars + ' star reviews'} /><span className="numbers text-right">{count}</span></div> })}</div>}
          {reviews.map(review => <article key={review._id} className="panel p-4 text-sm"><div className="flex justify-between gap-3"><strong>{review.user?.name}</strong><span className="text-amber-star" aria-label={review.rating + ' out of 5 stars'}>{'★'.repeat(review.rating)}</span></div><p className="mt-2 text-ink-muted">{review.comment}</p></article>)}
        </section>
      </div>
      <form onSubmit={reserve} className="panel space-y-4 p-4 sm:p-5 lg:sticky lg:top-20">
        <div><strong className="numbers text-2xl">{money(car.pricePerDay * 100)}</strong> <span className="text-sm text-ink-muted">/ day</span></div>
        <RangeCalendar range={range} onSelect={setRange} booked={bookedRanges} />
        {!!days && <dl className="grid grid-cols-[1fr_auto] gap-2 border-t border-border pt-4 text-sm"><dt>{money(car.pricePerDay * 100)} × {days} days</dt><dd className="numbers">{money(base)}</dd><dt>Service fee (10%)</dt><dd className="numbers">{money(fee)}</dd><dt className="font-bold">Total</dt><dd className="numbers font-bold">{money(base + fee)}</dd></dl>}
        <fieldset className="grid gap-2 border-t border-border pt-4 text-sm"><legend className="sr-only">Payment method</legend>
          {stripe && <label><input type="radio" name="payment" checked={paymentMethod === 'stripe'} onChange={() => setPaymentMethod('stripe')} /> Pay Online (Stripe)</label>}
          <label><input type="radio" name="payment" checked={paymentMethod === 'pay_at_pickup'} onChange={() => setPaymentMethod('pay_at_pickup')} /> Reserve &amp; Pay at Pickup</label>
        </fieldset>
        <button className="primary w-full" disabled={!days || busy || ownCar}>{ownCar ? 'Your listing' : busy ? 'Reserving…' : paymentMethod === 'stripe' ? 'Continue to Stripe' : 'Reserve vehicle'}</button>
      </form>
    </div>
  </main>
}
