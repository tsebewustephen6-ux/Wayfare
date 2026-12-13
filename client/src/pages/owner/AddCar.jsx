import { useEffect, useState } from 'react'
import { CloudUpload } from 'lucide-react'
import toast from 'react-hot-toast'
import Title from '../../components/owner/Title'
import { cityList } from '../../assets/assets'
import { notifyError, useAppContext } from '../../context/AppContext'

const inputs = [
  ['Brand', 'brand', 'text', 'e.g. BMW'],
  ['Model', 'model', 'text', 'e.g. X5'],
  ['Year', 'year', 'number', '2025', 1886],
  ['Daily Price', 'pricePerDay', 'number', '100', 1, '0.01'],
  ['Category', 'category', ['Sedan', 'SUV', 'Van']],
  ['Transmission', 'transmission', ['Automatic', 'Manual', 'Semi-Automatic']],
  ['Fuel Type', 'fuel_type', ['Gas', 'Diesel', 'Hybrid', 'Electric']],
  ['Seating Capacity', 'seating_capacity', 'number', '4', 1],
  ['Location', 'location', cityList]
]

export default function AddCar() {
  const { api, fetchCars, currency } = useAppContext()
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!image) return
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!image) return toast.error('Select a car image.')
    setBusy(true)
    try {
      const data = new FormData(form)
      data.delete('image')
      const upload = new FormData()
      upload.append('image', image)
      upload.append('carData', JSON.stringify(Object.fromEntries(data)))
      const response = await api.post('/api/owner/add-car', upload)
      toast.success(response.data.message)
      form.reset()
      setImage(null)
      setPreview('')
      await fetchCars()
    } catch (error) {
      notifyError(error)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <Title title="Add New Car" subTitle="Enter your car details to make it available for customers to book." />
    <form className="add-car-form" onSubmit={submit}>
      <label className="upload-label"><span>{image && preview ? <img src={preview} alt="Selected car preview" /> : <CloudUpload />}</span>
        <span>Upload a picture of your car</span>
        <input type="file" name="image" required accept="image/jpeg,image/png,image/webp" onChange={event => setImage(event.target.files[0] || null)} />
      </label>
      <div className="add-car-grid">{inputs.map(([label, name, type, placeholder, min, step]) => <label key={name}>{name === 'pricePerDay' ? label + ' (' + currency + ')' : label}
        {Array.isArray(type) ? <select name={name} required defaultValue=""><option value="">Select {label.toLowerCase()}</option>{type.map(option => <option key={option}>{option}</option>)}</select> :
          <input name={name} type={type} placeholder={placeholder} required min={min} step={step} max={name === 'year' ? new Date().getFullYear() + 1 : undefined} maxLength={100} />}
      </label>)}</div>
      <label>Description<textarea name="description" required rows="5" maxLength={3000} placeholder="Describe your car" /></label>
      <button className="button" disabled={busy}>{busy ? 'Listing…' : 'List Your Car'}</button>
    </form>
  </>
}
