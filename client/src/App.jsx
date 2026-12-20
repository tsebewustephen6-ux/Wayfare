import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAppContext } from './context/AppContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Login from './components/Login'
import Home from './pages/Home'
import Cars from './pages/Cars'
import CarDetails from './pages/CarDetails'
import MyBookings from './pages/MyBookings'
import Layout from './pages/owner/Layout'
import { DashboardSkeleton } from './components/ui/Skeleton'
import AddCar from './pages/owner/AddCar'
import EditCar from './pages/owner/EditCar'
import ManageCars from './pages/owner/ManageCars'
import ManageBookings from './pages/owner/ManageBookings'

const Dashboard = lazy(() => import('./pages/owner/Dashboard'))

export default function App() {
  const { pathname } = useLocation()
  const { showLogin } = useAppContext()
  const ownerPage = pathname === '/owner' || pathname.startsWith('/owner/')
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return <>
    <Toaster />
    {showLogin && <Login />}
    {!ownerPage && <Navbar />}
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cars" element={<Cars />} />
      <Route path="/car-details/:id" element={<CarDetails />} />
      <Route path="/my-bookings" element={<MyBookings />} />
      <Route path="/owner" element={<Layout />}>
        <Route index element={<Suspense fallback={<DashboardSkeleton />}><Dashboard /></Suspense>} />
        <Route path='add-car' element={<AddCar />} />
        <Route path='edit-car/:id' element={<EditCar />} />
        <Route path="manage-cars" element={<ManageCars />} />
        <Route path="manage-bookings" element={<ManageBookings />} />
      </Route>
    </Routes>
    {!ownerPage && <Footer />}
  </>
}
