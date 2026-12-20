import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseISO } from 'date-fns'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useAppContext } from '../context/AppContext'
import CarCard from '../components/CarCard'
import { Modal } from '../components/ui/Modal'
import { CarCardSkeleton } from '../components/ui/Skeleton'
import RangeCalendar, { dateKey, dateLabel } from '../components/ui/RangeCalendar'

const sortOptions = { newest: 'Newest', price_asc: 'Price: Low to High', price_desc: 'Price: High to Low', rating_desc: 'Top Rated' }

export default function Cars() {
  const { api, filters: initialFilters, currency } = useAppContext()
  const [params, setParams] = useSearchParams()
  const [result, setResult] = useState(null)
  const [request, setRequest] = useState({ key: '', error: '' })
  const [drawer, setDrawer] = useState('')
  const [range, setRange] = useState()
  const [retry, setRetry] = useState(0)
  const key = params.toString()
  const loading = request.key !== key || !result && !request.error
  const filters = result?.filters || initialFilters
  const current = Object.fromEntries(params)
  const features = current.features?.split(',') ?? []
  useEffect(() => {
    const controller = new AbortController()
    api.get('/api/user/cars', { params, signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) { setResult(data); setRequest({ key, error: '' }) }
    }).catch(error => {
      if (!controller.signal.aborted) setRequest({ key, error: error.response?.data?.message ?? 'Could not load the fleet.' })
    })
    return () => controller.abort()
  }, [api, key, params, retry])

  function update(changes) {
    const next = new URLSearchParams(params)
    if (!('page' in changes)) next.delete('page')
    for (const [name, value] of Object.entries(changes)) value ? next.set(name, value) : next.delete(name)
    setParams(next)
  }
  function openDates() {
    setRange(current.pickupDate && current.returnDate ? { from: parseISO(current.pickupDate), to: parseISO(current.returnDate) } : undefined)
    setDrawer('dates')
  }
  const select = (name, label, options = []) => <label className="grid gap-1 text-xs text-ink-muted">{label}<select value={current[name] ?? ''} className="field text-ink" onChange={e => update({ [name]: e.target.value })}><option value="">Any</option>{options.map(value => <option key={value}>{value}</option>)}</select></label>
  const filterCount = ['location', 'transmission', 'fuel_type', 'minSeats', 'minPrice', 'maxPrice', 'features', 'pickupDate', 'category'].filter(name => current[name]).length
  return <main className="shell min-h-[65vh] py-8">
    <h1 className="editorial mb-5 text-4xl">Explore the fleet</h1>
    <div className="sticky top-15 z-20 mb-5 grid gap-3 border-y border-border bg-canvas/95 py-3 backdrop-blur sm:flex sm:items-center">
      <form key={current.q ?? ''} className="flex flex-1 items-center gap-2" onSubmit={event => { event.preventDefault(); update({ q: new FormData(event.currentTarget).get('q').trim() }) }}>
        <input defaultValue={current.q} className="field" name="q" aria-label="Search fleet" placeholder="Search make, model, city..." /><button className="pill" aria-label="Search"><Search size={17} /></button>
      </form>
      <div className="flex flex-wrap items-center gap-2">
        <button className="pill" onClick={openDates}>{current.pickupDate ? dateLabel(current.pickupDate) + ' – ' + dateLabel(current.returnDate) : 'Dates'}</button>
        <button className="pill gap-1.5" onClick={() => setDrawer('filters')}><SlidersHorizontal size={14} /><span className="hidden sm:inline">All </span>Filters {filterCount > 0 && <span className="numbers rounded-full bg-surface-subtle px-1.5">{filterCount}</span>}</button>
        <select aria-label="Sort fleet" className="pill bg-white" value={current.sort || 'newest'} onChange={event => update({ sort: event.target.value })}>{Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      </div>
    </div>
    <div className="mb-5 flex flex-wrap gap-2"><button className={'pill ' + (!current.category ? 'bg-ink text-white' : '')} onClick={() => update({ category: '' })}>All Fleet</button>{filters.categories?.map(category => <button key={category} aria-pressed={category === current.category} className={'pill ' + (category === current.category ? 'bg-ink text-white' : '')} onClick={() => update({ category })}>{category}</button>)}</div>
    {!loading && request.error ? <p role="alert" className="panel p-5">{request.error} <button className="underline" onClick={() => { setRequest({ key: '', error: '' }); setRetry(value => value + 1) }}>Retry</button></p> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {loading ? Array.from({ length: 6 }, (_, i) => <CarCardSkeleton key={i} />) : result.cars.map(car => <CarCard key={car._id} car={car} />)}
      {!loading && !result.cars.length && <p className="text-sm text-ink-muted">No vehicles match these filters.</p>}
    </div>}
    {!loading && !request.error && result.totalPages > 1 && <nav aria-label="Pagination" className="mt-7 flex items-center justify-center gap-4 text-sm"><button className="pill disabled:opacity-40" disabled={result.page === 1} onClick={() => update({ page: result.page - 1 })}>Previous</button><span className="numbers">{result.page} / {result.totalPages}</span><button className="pill disabled:opacity-40" disabled={result.page >= result.totalPages} onClick={() => update({ page: result.page + 1 })}>Next</button></nav>}
    {drawer === 'filters' && <Modal title="Fleet filters" drawer onClose={() => setDrawer('')}><div className="grid gap-4">
      {select('location', 'Location', filters.locations)}{select('transmission', 'Transmission', filters.transmissions)}{select('fuel_type', 'Fuel type', filters.fuelTypes)}{select('minSeats', 'Minimum seats', [2, 4, 5, 7, 8])}
      {!!filters.maxPrice && <label className="grid gap-2 text-sm">Maximum daily price <output className="numbers">{currency}{current.maxPrice ?? filters.maxPrice}</output><input aria-label="Maximum daily price" type="range" min="1" max={Math.ceil(filters.maxPrice)} value={current.maxPrice ?? filters.maxPrice} onChange={event => update({ maxPrice: event.target.value })} /></label>}
      <fieldset><legend className="mb-2 text-sm">Features</legend><div className="flex flex-wrap gap-2">{filters.features?.map(feature => <button key={feature} aria-pressed={features.includes(feature)} className={'pill ' + (features.includes(feature) ? 'bg-ink text-white' : '')} onClick={() => update({ features: (features.includes(feature) ? features.filter(item => item !== feature) : [...features, feature]).join(',') })}>{feature}</button>)}</div></fieldset>
      <div className="flex justify-between"><button className="pill" onClick={() => setParams({})}>Clear all</button><button className="primary" onClick={() => setDrawer('')}>View results</button></div>
    </div></Modal>}
    {drawer === 'dates' && <Modal title="Rental dates" onClose={() => setDrawer('')}><RangeCalendar range={range} onSelect={setRange} />
      <div className="mt-4 flex justify-between"><button className="pill" onClick={() => { update({ pickupDate: '', returnDate: '' }); setDrawer('') }}>Clear dates</button><button className="primary" disabled={!range?.to || !range?.from} onClick={() => { update({ pickupDate: dateKey(range.from), returnDate: dateKey(range.to) }); setDrawer('') }}>Apply dates</button></div>
    </Modal>}
  </main>
}
