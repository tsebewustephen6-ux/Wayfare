import { useAppContext } from '../context/AppContext'

export default function DateFields() {
  const { pickupDate, setPickupDate, returnDate, setReturnDate } = useAppContext()
  const today = new Date().toISOString().slice(0, 10)
  const pickupTime = Date.parse(pickupDate)
  const nextDay = Number.isFinite(pickupTime) ? new Date(pickupTime + 86400000).toISOString().slice(0, 10) : today
  return <>
    <label>Pickup Date<input required name="pickupDate" type="date" min={today} value={pickupDate} onChange={event => {
      const next = event.target.value
      setPickupDate(next)
      if (returnDate && returnDate <= next) setReturnDate('')
    }} /></label>
    <label>Return Date<input required name="returnDate" type="date" min={nextDay} value={returnDate} onChange={event => setReturnDate(event.target.value)} /></label>
  </>
}
