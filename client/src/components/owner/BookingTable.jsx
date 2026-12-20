import Badge from '../ui/Badge'
import { dateLabel } from '../ui/RangeCalendar'

export default function BookingTable({ bookings, currency, actions }) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[720px] text-left text-xs">
      <thead className="border-y border-[#E5E7EB] bg-[#F8F9FA] text-ink-muted"><tr>{['Vehicle', 'Renter', 'Rental period', 'Amount', 'Payment', 'Status', ...(actions ? ['Actions'] : [])].map(title => <th scope="col" key={title} className="whitespace-nowrap px-4 py-3 font-medium">{title}</th>)}</tr></thead>
      <tbody className="divide-y divide-[#E5E7EB]">{bookings.map(booking => {
        const car = booking.car
        const payment = booking.paymentStatus ?? 'unpaid'
        const label = payment === 'refunded' ? 'Refunded' : booking.paymentMethod === 'stripe' ? (payment === 'paid' ? 'Stripe · Paid' : 'Stripe · Unpaid') : payment === 'paid' ? 'Paid' : 'Pay at Pickup'
        return <tr key={booking._id}>
          <td className="px-4 py-2.5"><div className="flex items-center gap-2">{car?.image && <img src={car.image} alt="" className="h-8 w-11 rounded-md object-cover" />}<strong>{car ? car.brand + ' ' + car.model : 'Vehicle removed'}</strong></div></td>
          <td className="px-4 py-2.5">{booking.user?.name ?? 'Renter unavailable'}{booking.user?.email && <small className="block text-ink-muted">{booking.user.email}</small>}</td>
          <td className="numbers px-4 py-2.5">{dateLabel(booking.pickupDate)} – {dateLabel(booking.returnDate)}</td>
          <td className="numbers px-4 py-2.5">{currency}{Number(booking.price).toFixed(2)}</td>
          <td className="px-4 py-2.5"><Badge status={payment}>{label}</Badge></td><td className="px-4 py-2.5"><Badge status={booking.status} /></td>
          {actions && <td className="px-4 py-2.5">{actions(booking)}</td>}
        </tr>
      })}</tbody>
    </table>
    {!bookings.length && <p className="p-5 text-sm text-ink-muted">No bookings to display.</p>}
  </div>
}
