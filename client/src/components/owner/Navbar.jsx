import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, PanelLeft, Plus } from 'lucide-react'

export default function Navbar({ collapsed, onCollapse, onMenu }) {
  const { pathname } = useLocation()
  const section = pathname.split('/')[2]
  const label = { 'add-car': 'Add Vehicle', 'edit-car': 'Edit Vehicle', 'manage-cars': 'Manage Fleet', 'manage-bookings': 'Manage Bookings' }[section] ?? 'Overview'
  return <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 py-2 sm:px-7">
    <div className="flex items-center gap-3 text-sm">
      <button type="button" className="pill md:hidden" aria-label="Open owner navigation" onClick={onMenu}><Menu size={16} /></button>
      <button type="button" className="pill hidden md:inline-flex" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onCollapse}><PanelLeft size={15} /></button>
      <nav aria-label="Console breadcrumb" className="flex items-center gap-2"><Link className="text-ink-muted" to="/owner">Console</Link><span aria-hidden>/</span><span aria-current="page" className="font-semibold">{label}</span></nav>
    </div>
    <div className="flex items-center gap-2">
      <Link to="/" className="pill gap-1.5"><ArrowUpRight size={14} />Back to Marketplace</Link>
      {section !== 'add-car' && <Link to="/owner/add-car" className="primary gap-1.5"><Plus size={15} />Add Vehicle</Link>}
    </div>
  </header>
}
