import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Axios from 'axios'
import toast from 'react-hot-toast'

const AppContext = createContext(null)
const api = Axios.create({ baseURL: import.meta.env.VITE_BASE_URL || 'http://localhost:3000', timeout: 15000 })
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})
export function notifyError(error) {
  toast.error(error.response?.data?.message || error.message)
}

export function AppProvider({ children }) {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(!token)
  const [showLogin, setShowLogin] = useState(false)
  const [cars, setCars] = useState([])
  const [filters, setFilters] = useState({})
  const [carsLoading, setCarsLoading] = useState(true)
  const [carsError, setCarsError] = useState('')

  const fetchUser = useCallback(async () => {
    const { data } = await api.get('/api/user/data')
    setUser(data.user)
    return data.user
  }, [])

  const fetchCars = useCallback(async () => {
    setCarsLoading(true)
    try {
      const { data } = await api.get('/api/user/cars')
      setCars(data.cars)
      setFilters(data.filters)
      setCarsError('')
    } catch (error) {
      setCarsError(error.response?.data?.message || 'Cars are temporarily unavailable.')
    } finally {
      setCarsLoading(false)
    }
  }, [])

  function logout() {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setAuthReady(true)
    toast.success('Logged out.')
  }

  async function login(nextToken) {
    localStorage.setItem('token', nextToken)
    try {
      const nextUser = await fetchUser()
      setToken(nextToken)
      setShowLogin(false)
      return nextUser
    } catch (error) {
      localStorage.removeItem('token')
      throw error
    }
  }

  async function listCars() {
    if (!user) return setShowLogin(true)
    if (user.role === 'owner') return navigate('/owner')
    try {
      const { data } = await api.post('/api/owner/change-role')
      await fetchUser()
      toast.success(data.message)
      navigate('/owner')
    } catch (error) {
      notifyError(error)
    }
  }

  useEffect(() => {
    let active = true
    if (token) {
      api.get('/api/user/data').then(({ data }) => {
        if (active) setUser(data.user)
      }).catch(error => {
        if (!active) return
        if (error.response?.status === 401) {
          localStorage.removeItem('token')
          setToken(null)
          setUser(null)
        }
        notifyError(error)
      }).finally(() => {
        if (active) setAuthReady(true)
      })
    }
    return () => { active = false }
  }, [token])

  useEffect(() => { fetchCars() }, [fetchCars])

  return <AppContext.Provider value={{
    api, navigate, filters, currency: import.meta.env.VITE_CURRENCY || '$', token, user,
    isOwner: user?.role === 'owner', authReady, showLogin, setShowLogin, login, logout,
    cars, carsLoading, carsError, fetchCars, fetchUser, listCars
  }}>{children}</AppContext.Provider>
}
export const useAppContext = () => useContext(AppContext)
