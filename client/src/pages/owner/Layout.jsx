import { Navigate, Outlet } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import Navbar from '../../components/owner/Navbar'
import Sidebar from '../../components/owner/Sidebar'
import Loader from '../../components/Loader'

export default function Layout() {
  const { isOwner, authReady } = useAppContext()
  if (!authReady) return <Loader />
  if (!isOwner) return <Navigate to="/" replace />
  return <><Navbar /><div className="owner-layout"><Sidebar /><main className="owner-content"><Outlet /></main></div></>
}
