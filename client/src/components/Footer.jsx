import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

export default function Footer() {
  const { listCars } = useAppContext()
  return <footer className="border-t border-border">
    <div className="shell grid grid-cols-2 gap-7 py-9 text-sm sm:grid-cols-4">
      <div><Link to="/" className="editorial text-2xl">Wayfare.</Link></div>
      <div className="grid content-start gap-2"><strong>Explore</strong><Link to="/cars">Fleet</Link><Link to="/my-bookings">My Bookings</Link></div>
      <div className="grid content-start gap-2"><strong>Hosts</strong><button className="text-left" onClick={listCars}>List Your Car</button></div>
      <div className="grid content-start gap-2"><strong>Concierge</strong><a className="break-words" href="mailto:concierge@wayfare.app">concierge@wayfare.app</a></div>
    </div>
  </footer>
}
