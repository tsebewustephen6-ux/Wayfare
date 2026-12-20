import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'
import { Modal } from './ui/Modal'

export default function Login() {
  const { api, login, navigate, setShowLogin } = useAppContext()
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const payload = Object.fromEntries(new FormData(event.currentTarget))
      const { data } = await api.post('/api/user/' + (register ? 'register' : 'login'), payload)
      const user = await login(data.token)
      toast.success(register ? 'Account created.' : 'Signed in.')
      if (user?.role === 'owner') navigate('/owner')
    } catch (failure) {
      setError(failure.response?.data?.message || 'Sign-in is temporarily unavailable.')
    } finally {
      setBusy(false)
    }
  }
  return <Modal title={register ? 'Create Account' : 'Sign In'} onClose={() => setShowLogin(false)}>
    <form onSubmit={submit} className="grid gap-4">
      {register && <label className="grid gap-1 text-sm">Name<input name="name" autoComplete="name" className="field" required maxLength={100} /></label>}
      <label className="grid gap-1 text-sm">{register ? 'Email' : 'Email or Username'}<input name="email" type={register ? 'email' : 'text'} autoComplete={register ? 'email' : 'username'} className="field" required /></label>
      <label className="grid gap-1 text-sm">Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : 1} className="field" required /></label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button disabled={busy} className="primary">{busy ? 'Please wait…' : register ? 'Create Account' : 'Sign In'}</button>
    </form>
    <button onClick={() => { setRegister(!register); setError('') }} className="mt-4 text-sm underline">{register ? 'Already registered? Sign in' : 'Create an account'}</button>
  </Modal>
}
