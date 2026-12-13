import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'
import { motion } from 'motion/react'
import { assets, menuLinks } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

export function Brand() {
  return <Link to="/" className="brand"><img src={assets.logo} alt="" width="36" height="36" />Wayfare<span>.</span></Link>
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, isOwner, listCars, logout, setShowLogin } = useAppContext()
  useEffect(() => { setOpen(false) }, [pathname])
  return <motion.header className={'site-nav ' + (pathname === '/' ? 'home-nav' : '')}
    initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }}>
    <div className="nav-inner shell"><Brand />
      <button type="button" className="menu-toggle icon-button" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="customer-menu">{open ? <X /> : <Menu />}</button>
      <nav id="customer-menu" className={'nav-links ' + (open ? 'open' : '')} aria-label="Main">
        {menuLinks.map(([name, path]) => <NavLink key={path} to={path} end>{name}</NavLink>)}
        <label className="nav-search"><Search size={17} /><input aria-label="Search Products" placeholder="Search Products" /></label>
        <button className="plain" onClick={() => { setOpen(false); listCars() }}>{isOwner ? 'Dashboard' : 'List Cars'}</button>
        <button className="button compact" onClick={() => { setOpen(false); user ? logout() : setShowLogin(true) }}>{user ? 'Logout' : 'Login'}</button>
      </nav>
    </div>
  </motion.header>
}
