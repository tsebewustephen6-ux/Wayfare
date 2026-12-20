import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppContext } from '../../context/AppContext'
import { DashboardSkeleton } from '../../components/ui/Skeleton'
import BookingTable from '../../components/owner/BookingTable'
import { useOwnerData } from './useOwnerData'

function monthLabel(month) {
  return new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(new Date(month + '-01'))
}

function RevenueTooltip({ active, payload, label, money }) {
  if (!active || !payload?.length) return null
  return <div className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs shadow-lg"><span className="text-ink-muted">{monthLabel(label)}</span> <strong className="numbers">{money(payload[0].value)}</strong></div>
}

const statusColors = { confirmed: 'bg-[#398872]', pending: 'bg-[#DDA74B]', cancelled: 'bg-[#B67070]', completed: 'bg-[#8593A9]' }
const cardClass = 'rounded-xl border border-[#E5E7EB] bg-white'

export default function Dashboard() {
  const { currency } = useAppContext()
  const { value: data, error, refresh } = useOwnerData('/api/owner/dashboard', 'dashboardData')
  if (error) return <p role="alert">{error} <button className="underline" onClick={() => refresh()}>Retry</button></p>
  if (!data) return <DashboardSkeleton />
  const money = (value) => currency + Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })
  const delta = data.revenueDeltaPercent
  return <div className="space-y-4">
    <h1 className="sr-only">Overview</h1>
    <section aria-label="Fleet performance" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <article className={cardClass + ' p-4'}><h2 className="mb-2 text-xs text-ink-muted">Monthly Revenue</h2><div className="flex flex-wrap items-center justify-between gap-2"><strong className="numbers text-2xl">{money(data.monthlyRevenue)}</strong>{delta != null && <span aria-label="Change from previous month" className={'numbers rounded-full px-2 py-0.5 text-xs ' + (delta < 0 ? 'bg-red-100 text-danger' : 'bg-green-100 text-success')}>{delta >= 0 ? '+' : ''}{delta}%</span>}</div><p className="mt-2 text-xs text-ink-muted">Previous month <span className="numbers">{money(data.previousMonthRevenue)}</span></p></article>
      <article className={cardClass + ' p-4'}><h2 className="mb-2 text-xs text-ink-muted">Total Bookings</h2><strong className="numbers text-2xl">{data.totalBookings}</strong><p className="mt-2 text-xs text-ink-muted"><span className="numbers">{money(data.totalRevenue)}</span> all-time revenue</p></article>
      <article className={cardClass + ' p-4'}><h2 className="mb-2 text-xs text-ink-muted">Active Fleet</h2><strong className="numbers text-2xl">{data.availableCars} / {data.totalCars}</strong><p className="mt-2 text-xs text-ink-muted">Available vehicles</p></article>
      <Link to="/owner/manage-bookings?status=pending" className={cardClass + ' block p-4 hover:border-border-strong'}><h2 className="mb-2 text-xs text-ink-muted">Pending Requests</h2><div className="flex flex-wrap items-center justify-between gap-2"><strong className="numbers text-2xl">{data.pendingBookings}</strong>{data.pendingBookings > 0 && <span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-warning">Action required</span>}</div></Link>
    </section>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className={cardClass + ' min-w-0 p-4'}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Revenue Trend</h2><span className="pill numbers">{monthLabel(data.revenueSeries[0].month)} – {monthLabel(data.revenueSeries.at(-1).month)}</span></div>
        <div className="h-54"><ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={data.revenueSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <defs><linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#70AA99" stopOpacity={0.4} /><stop offset="100%" stopColor="#70AA99" stopOpacity={0.02} /></linearGradient></defs>
            <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="3 4" />
            <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#5E6470' }} />
            <YAxis tickFormatter={money} tickLine={false} axisLine={false} width={68} tick={{ fontSize: 11, fill: '#5E6470' }} />
            <Tooltip content={<RevenueTooltip money={money} />} />
            <Area dataKey="revenue" type="monotone" stroke="#648E82" strokeWidth={2} fill="url(#revenue-fill)" />
          </AreaChart>
        </ResponsiveContainer></div>
      </section>
      <section className={cardClass + ' p-4'}><h2 className="font-bold">Booking Status</h2><p className="mt-1 text-xs text-ink-muted">All reservations by status</p><div className="mt-5 space-y-4">{[...data.statusBreakdown].sort((a, b) => b.count - a.count).map(({ status, count }) => {
        const percent = data.totalBookings ? Math.round(count / data.totalBookings * 100) : 0
        return <div key={status}><div className="mb-1 flex justify-between text-xs"><span className="capitalize">{status}</span><span className="numbers">{count} · {percent}%</span></div><div role="progressbar" aria-label={status} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-[#E5E7EB]"><div className={'h-full rounded-full ' + statusColors[status]} style={{ width: percent + '%' }} /></div></div>
      })}</div></section>
    </div>
    <section className={cardClass + ' overflow-hidden'}><div className="flex items-center justify-between gap-3 p-4"><h2 className="font-bold">Recent Bookings</h2><Link className="pill" to="/owner/manage-bookings">All bookings</Link></div><BookingTable bookings={data.recentBookings} currency={currency} /></section>
  </div>
}
