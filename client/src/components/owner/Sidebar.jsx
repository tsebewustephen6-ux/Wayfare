import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { CalendarDays, Car, LayoutDashboard, Plus, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../../context/AppContext'

const destinations = [
  ['Dashboard', '/owner', LayoutDashboard],
  ['Add Vehicle', '/owner/add-car', Plus],
  ['Manage Fleet', '/owner/manage-cars', Car],
  ['Manage Bookings', '/owner/manage-bookings', CalendarDays]
]

export default function Sidebar({ collapsed, onNavigate }) {
  const { user, api, fetchUser } = useAppContext()
  const [busy, setBusy] = useState(false)
  const input = useRef(null)
  async function upload(event) {
    const file = event.currentTarget.files[0]
    event.currentTarget.value = ''
    if (!file) return
    const form = new FormData()
    form.append('image', file)
    setBusy(true)
    try {
      const { data } = await api.post('/api/owner/update-image', form)
      await fetchUser()
      toast.success(data.message)
    } catch (error) { notifyError(error) } finally { setBusy(false) }
  }
  return <div className="p-3">
    <Link to="/owner" onClick={onNavigate} aria-label="Wayfare owner dashboard" className={'flex items-center gap-2.5 px-1 py-3' + (collapsed ? ' justify-center' : '')}>
      <img src="/logo.svg" alt="" className="size-7 shrink-0 rounded-lg" />
      {!collapsed && <span className="editorial text-xl tracking-tight">Wayfare<span className="text-amber-star">.</span></span>}
    </Link>
    <div className="my-3 flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={upload} />
      <button type="button" onClick={() => input.current.click()} disabled={busy} title="Update profile image" aria-label={busy ? 'Uploading profile image' : 'Update profile image'} className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-surface-subtle disabled:animate-pulse">
        {user.image ? <img src={user.image} alt="" className="size-full object-cover" /> : <UserRound size={18} />}
      </button>
      {!collapsed && <div className="min-w-0 text-xs"><p className="truncate font-semibold">{user.name}</p><p className="text-ink-muted" aria-live="polite">{busy ? 'Uploading…' : 'Fleet Owner'}</p></div>}
    </div>
    <nav aria-label="Owner console" className="grid gap-1">{destinations.map(([label, to, Icon]) => <NavLink end key={to} to={to} title={label} aria-label={label} onClick={onNavigate} className={({ isActive }) => 'flex items-center gap-2 rounded-lg px-2 py-2 text-xs hover:bg-[#F8F9FA] ' + (isActive ? 'bg-[#F1F3F4] font-bold' : 'text-ink-muted') + (collapsed ? ' justify-center' : '')}>
      <Icon size={17} className="shrink-0" />{!collapsed && label}
    </NavLink>)}</nav>
  </div>
}
