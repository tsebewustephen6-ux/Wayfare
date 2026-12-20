import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Search, UserRound } from 'lucide-react'
import { useAppContext } from '../context/AppContext'
import { Modal } from './ui/Modal'

export function Brand() {
  return <Link to='/' className='inline-flex items-center gap-2.5'>
    <img src='/logo.svg' alt='' className='size-7 rounded-lg' />
    <span className='editorial text-2xl tracking-tight'>Wayfare<span className='text-amber-star'>.</span></span>
  </Link>
}

export default function Navbar() {
  const { user, listCars, logout, navigate, setShowLogin } = useAppContext()
  const [drawer, setDrawer] = useState(false)
  const [search, setSearch] = useState('')
  function submit(event) {
    event.preventDefault()
    setDrawer(false)
    navigate(search.trim() ? '/cars?q=' + encodeURIComponent(search.trim()) : '/cars')
  }
  const links = [['/', 'Home'], ['/cars', 'Fleet'], ['/my-bookings', 'My Bookings']]
  const searchForm = <form onSubmit={submit} className="flex w-full items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5">
    <button aria-label="Submit fleet search"><Search size={15} /></button>
    <input className="min-w-0 flex-1 text-sm outline-none" value={search} onChange={event => setSearch(event.target.value)} aria-label="Search fleet" placeholder="Search make, model, city..." />
  </form>
  return <header className="sticky top-0 z-30 border-b border-border bg-canvas/90 backdrop-blur-md">
    <div className="shell flex min-h-15 items-center justify-between gap-5">
      <Brand />
      <nav aria-label="Marketplace" className="hidden items-center gap-4 text-xs md:flex">{links.map(([to, label]) => <NavLink end key={to} to={to}>{label}</NavLink>)}</nav>
      <div className="hidden w-full max-w-sm md:block">{searchForm}</div>
      <div className="hidden shrink-0 items-center gap-4 text-xs md:flex">
        <button onClick={listCars}>{user?.role === 'owner' ? 'Dashboard' : 'List Your Car'}</button>
        {user ? <details className="relative">
          <summary className="flex cursor-pointer list-none items-center" aria-label="Account options">{user.image ? <img src={user.image} alt="" className="size-8 rounded-full object-cover" /> : <UserRound size={20} />}</summary>
          <div className="panel absolute right-0 top-10 grid w-42 gap-3 p-4" onClick={event => event.currentTarget.parentElement.open = false}>
            <Link to="/my-bookings">My Bookings</Link>
            {user.role === 'owner' && <Link to="/owner">Owner Console</Link>}
            <button className="text-left" onClick={logout}>Logout</button>
          </div>
        </details> : <button className="primary rounded-full" onClick={() => setShowLogin(true)}>Sign In</button>}
      </div>
      <button className="pill md:hidden" aria-label="Open menu" onClick={() => setDrawer(true)}><Menu size={18} /></button>
    </div>
    {drawer && <Modal drawer title="Menu" onClose={() => setDrawer(false)}>
      {searchForm}
      <nav className="mt-6 grid gap-4">{links.map(([to, label]) => <Link key={to} to={to} onClick={() => setDrawer(false)}>{label}</Link>)}</nav>
      <div className="mt-6 grid gap-3">
        <button className="primary" onClick={() => { setDrawer(false); listCars() }}>{user?.role === 'owner' ? 'Dashboard' : 'List Your Car'}</button>
        <button className="pill" onClick={() => { setDrawer(false); user ? logout() : setShowLogin(true) }}>{user ? 'Logout' : 'Sign In'}</button>
      </div>
    </Modal>}
  </header>
}
