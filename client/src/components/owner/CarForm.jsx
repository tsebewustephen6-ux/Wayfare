import { useEffect, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../../context/AppContext'

const accepted = ['image/jpeg', 'image/png', 'image/webp']
const photoLimit = 5
const optionsByField = [
  ['category', 'Category', 'categories'],
  ['location', 'Location', 'locations'],
  ['transmission', 'Transmission', 'transmissions'],
  ['fuel_type', 'Fuel type', 'fuelTypes']
]

export default function CarForm({ car }) {
  const { api, filters, navigate, fetchCars, carsError } = useAppContext()
  const [photos, setPhotos] = useState(car?.images?.length ? car.images : car?.image ? [car.image] : [])
  const [features, setFeatures] = useState(car?.features ?? [])
  const [description, setDescription] = useState(car?.description ?? '')
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const input = useRef(null)
  const urls = useRef(new Set())
  useEffect(() => {
    const active = urls.current
    return () => { for (const url of active) URL.revokeObjectURL(url); active.clear() }
  }, [])

  function add(files) {
    if (!files.length || busy) return
    if (files.some(file => !accepted.includes(file.type) || file.size > 4 * 1024 * 1024)) {
      return setError('Choose JPEG, PNG, or WebP photos up to 4 MB each.')
    }
    if (photos.length + files.length > photoLimit) return setError('Choose up to five photos.')
    setError('')
    const newPhotos = files.map(file => {
      const preview = URL.createObjectURL(file)
      urls.current.add(preview)
      return { file, preview }
    })
    setPhotos([...photos, ...newPhotos])
  }

  function remove(index) {
    const photo = photos[index]
    if (typeof photo !== 'string') {
      URL.revokeObjectURL(photo.preview)
      urls.current.delete(photo.preview)
    }
    setPhotos(photos.filter((_, position) => position !== index))
    setError('')
  }

  async function save(event) {
    event.preventDefault()
    if (!photos.length) return setError('Add at least one photo.')
    const details = Object.fromEntries(new FormData(event.currentTarget))
    const form = new FormData()
    form.set('carData', JSON.stringify({ ...details, features, existingImages: photos.filter(photo => typeof photo === 'string') }))
    for (const photo of photos) if (typeof photo !== 'string') form.append('images', photo.file)
    setBusy(true)
    try {
      const response = car ? await api.put('/api/owner/cars/' + car._id, form) : await api.post('/api/owner/add-car', form)
      toast.success(response.data.message)
      await fetchCars()
      navigate('/owner/manage-cars')
    } catch (error) { notifyError(error) } finally { setBusy(false) }
  }

  function field(name, label, options = {}) {
    return <label className="grid gap-1 text-sm">{label}<input name={name} className="field" defaultValue={car?.[name]} required {...options} /></label>
  }

  return <form onSubmit={save} className="max-w-4xl space-y-4">
    <fieldset disabled={busy} className="space-y-4">
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-6">
        <h2 className="mb-3 font-bold">Vehicle photos</h2>
        <input type="file" ref={input} hidden accept={accepted.join(',')} multiple onChange={event => { add([...event.currentTarget.files]); event.currentTarget.value = '' }} />
        <button type="button" disabled={photos.length === photoLimit} onClick={() => input.current.click()}
          onDragOver={event => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)}
          onDrop={event => { event.preventDefault(); setDragging(false); add([...event.dataTransfer.files]) }}
          className={'grid w-full place-items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center text-sm disabled:opacity-50 ' + (dragging ? 'border-ink bg-surface-subtle' : 'border-border-strong bg-[#F8F9FA]')}>
          <ImagePlus size={23} /><strong>{photos.length === photoLimit ? 'Photo limit reached' : 'Drop photos here or choose files'}</strong><span className="text-xs text-ink-muted">Up to 5 JPEG, PNG, or WebP photos</span>
        </button>
        {!!photos.length && <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">{photos.map((photo, index) => {
          const src = typeof photo === 'string' ? photo : photo.preview
          return <div key={src + index} className="relative overflow-hidden rounded-lg border border-border">
            <img src={src} alt={'Vehicle photo ' + (index + 1)} className="aspect-square w-full object-cover" />
            {index === 0 && <span className="absolute left-1 top-1 rounded-full bg-white px-2 py-0.5 text-xs">Cover</span>}
            <button type="button" aria-label={'Remove photo ' + (index + 1)} className="absolute right-1 top-1 rounded-full bg-white p-1" onClick={() => remove(index)}><X size={14} /></button>
          </div>
        })}</div>}
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      </section>
      <section className="space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-6">
        <h2 className="font-bold">Vehicle specifications</h2>
        {carsError && <p role="alert" className="text-sm text-danger">{carsError} <button type="button" className="underline" onClick={fetchCars}>Retry</button></p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {field('brand', 'Brand', { maxLength: 100 })}{field('model', 'Model', { maxLength: 100 })}
          {field('year', 'Year', { type: 'number', min: 1886, max: new Date().getFullYear() + 1 })}
          {field('pricePerDay', 'Daily price', { type: 'number', min: 1, max: 100000, step: '0.01' })}
          {field('seating_capacity', 'Seating capacity', { type: 'number', min: 1, max: 30 })}
          {optionsByField.map(([name, label, key]) => <label className="grid gap-1 text-sm" key={name}>{label}<select name={name} defaultValue={car?.[name] ?? ''} required className="field"><option value="">Select {label.toLowerCase()}</option>{[...new Set([...(filters[key] ?? []), car?.[name]].filter(Boolean))].map(option => <option key={option}>{option}</option>)}</select></label>)}
        </div>
        <fieldset><legend className="mb-2 text-sm font-semibold">Features</legend><div className="flex flex-wrap gap-2">{(filters.features ?? []).map(feature => <button className={'pill ' + (features.includes(feature) ? 'bg-ink text-white' : '')} type="button" key={feature} aria-pressed={features.includes(feature)} onClick={() => setFeatures(features.includes(feature) ? features.filter(item => item !== feature) : [...features, feature])}>{feature}</button>)}</div></fieldset>
        <label className="grid gap-1 text-sm">Description<textarea name="description" required maxLength={3000} rows={5} className="field" value={description} onChange={event => setDescription(event.target.value)} /><span className="numbers justify-self-end text-xs text-ink-muted">{description.length} / 3000</span></label>
      </section>
    </fieldset>
    <div className="flex justify-end gap-2"><Link className="pill" to="/owner/manage-cars">Cancel</Link><button className="primary" disabled={busy || !filters.categories}>{busy ? 'Saving…' : car ? 'Save Changes' : 'Publish Vehicle'}</button></div>
  </form>
}
