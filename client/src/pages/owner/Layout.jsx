import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import Navbar from '../../components/owner/Navbar'
import Sidebar from '../../components/owner/Sidebar'
import { Modal } from '../../components/ui/Modal'
import { DashboardSkeleton } from '../../components/ui/Skeleton'

export default function Layout() {
  const { isOwner, authReady } = useAppContext()
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  if (!authReady) return <div className="shell py-8"><DashboardSkeleton /></div>
  if (!isOwner) return <Navigate to="/" replace />
  return <div className="flex min-h-screen bg-[#F8F9FA]">
    <aside className={'sticky top-0 hidden h-screen shrink-0 border-r border-[#E5E7EB] bg-white md:block ' + (collapsed ? 'w-17' : 'w-52')}><Sidebar collapsed={collapsed} /></aside>
    <div className="min-w-0 flex-1">
      <Navbar collapsed={collapsed} onCollapse={() => setCollapsed(value => !value)} onMenu={() => setDrawer(true)} />
      <main className="mx-auto max-w-[100rem] px-4 py-5 sm:p-7"><Outlet /></main>
    </div>
    {drawer && <Modal drawer title="Owner console" onClose={() => setDrawer(false)}><Sidebar onNavigate={() => setDrawer(false)} /></Modal>}
  </div>
}
