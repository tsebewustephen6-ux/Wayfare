import { CalendarDays, Car, CircleCheck, Clock3 } from 'lucide-react'
import Title from '../../components/owner/Title'
import Loader from '../../components/Loader'
import { useAppContext } from '../../context/AppContext'
import { Status, formatDay } from '../MyBookings'
import { useOwnerData } from './useOwnerData'

const stats = [
  ['Total Cars', 'totalCars', Car],
  ['Total Bookings', 'totalBookings', CalendarDays],
  ['Pending Bookings', 'pendingBookings', Clock3],
  ['Confirmed Bookings', 'completedBookings', CircleCheck]
]

export default function Dashboard() {
  const { currency } = useAppContext()
  const { value, error } = useOwnerData('/api/owner/dashboard', 'dashboardData')
  return <>
    <Title title="Admin Dashboard" subTitle="Track your listed cars, bookings and revenue." />
    {error ? <p role="alert">{error}</p> : !value ? <Loader /> : <>
      <div className="stats-grid">{stats.map(([label, key, Icon]) => <div className="stat" key={key}><div><p>{label}</p><strong>{value[key]}</strong></div><span><Icon size={22} /></span></div>)}</div>
      <div className="dashboard-bottom">
        <section className="owner-panel"><h2>Recent Bookings</h2><p>Latest reservations for your cars.</p>
          {!value.recentBookings.length && <p className="panel-empty">No bookings yet.</p>}
          {value.recentBookings.map(booking => <div className="recent-booking" key={booking._id}>
            <CalendarDays size={20} /><div><strong>{booking.car ? booking.car.brand + ' ' + booking.car.model : 'Car unavailable'}</strong><p>{formatDay(booking.createdAt)}</p></div>
            <span>{currency}{booking.price}</span><Status status={booking.status} />
          </div>)}
        </section>
        <section className="owner-panel revenue"><h2>Monthly Revenue</h2><p>Revenue from confirmed bookings.</p><strong>{currency}{value.monthlyRevenue}</strong></section>
      </div>
    </>}
  </>
}
