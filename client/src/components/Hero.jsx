import { useAppContext } from '../context/AppContext'
import { addDays, format, parseISO } from 'date-fns'
import { useState } from 'react'

export default function Hero() {
  const { navigate, filters } = useAppContext()
  const [pickup, setPickup] = useState('')
  function submit(event) {
    event.preventDefault()
    const params = new URLSearchParams([...new FormData(event.currentTarget)].filter(([, value]) => value))
    navigate('/cars?' + params)
  }
  const today = format(new Date(), 'yyyy-MM-dd')
  return <section className="relative overflow-hidden rounded-3xl bg-hero-dark px-6 pb-7 pt-9 text-white sm:px-9 sm:pt-11">
    <div className="pointer-events-none absolute inset-0 bg-[url('/banner.webp')] bg-cover bg-center grayscale md:left-[32%]" />
    <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-hero-dark via-hero-dark/75 to-hero-dark/10" />
    <div className="relative">
      <h1 className="editorial max-w-md text-4xl leading-[1.04] tracking-tight sm:text-6xl">Drive the exact car you reserve.</h1>
      <p className="my-4 text-sm text-white/80">Curated luxury vehicles, delivered seamlessly.</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/75">{['Exact Model Guaranteed', 'Instant Availability', 'Transparent Pricing'].map(label => <li key={label}>✓ {label}</li>)}</ul>
      <form onSubmit={submit} className="mt-7 grid items-end gap-3 rounded-xl bg-white p-3 text-ink sm:grid-cols-[1fr_1fr_1fr_auto]">
        <label className="grid gap-1 text-xs text-ink-muted">Location<select name="location" className="field text-ink"><option value="">All locations</option>{filters.locations?.map(city => <option key={city}>{city}</option>)}</select></label>
        <label className="grid gap-1 text-xs text-ink-muted">Pickup Date<input type="date" name="pickupDate" value={pickup} onChange={event => setPickup(event.target.value)} className="field numbers text-ink" min={today} required /></label>
        <label className="grid gap-1 text-xs text-ink-muted">Return Date<input type="date" name="returnDate" className="field numbers text-ink" min={pickup ? format(addDays(parseISO(pickup), 1), 'yyyy-MM-dd') : today} required /></label>
        <button className="primary rounded-full">Search Fleet</button>
      </form>
    </div>
  </section>
}
