import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../context/AppContext'

export default function Login() {
  const { api, login, setShowLogin } = useAppContext()
  const [register, setRegister] = useState(false)
  const [busy, setBusy] = useState(false)
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget))
      const { data } = await api.post('/api/user/' + (register ? 'register' : 'login'), fields)
      await login(data.token)
      toast.success(register ? 'Account created.' : 'Logged in.')
    } catch (error) {
      notifyError(error)
    } finally {
      setBusy(false)
    }
  }

  return <dialog className="login-dialog" ref={dialog} onCancel={() => setShowLogin(false)}
    onClick={event => { if (event.target === event.currentTarget) setShowLogin(false) }} aria-labelledby="login-title">
    <form onSubmit={submit}>
      <button type="button" className="icon-button close-login" aria-label="Close" onClick={() => setShowLogin(false)}><X /></button>
      <h2 id="login-title">User <span>{register ? 'Sign Up' : 'Login'}</span></h2>
      {register && <label>Name<input name="name" placeholder="Your name" required maxLength={100} autoComplete="name" /></label>}
      <label>Email<input name="email" type="email" required placeholder="you@example.com" autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={register ? 8 : undefined} placeholder="Password" autoComplete={register ? 'new-password' : 'current-password'} /></label>
      <p>{register ? 'Already have an account?' : 'Create an account?'} <button type="button" className="text-button" onClick={() => setRegister(!register)}>Click here</button></p>
      <button className="button" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create Account' : 'Login'}</button>
    </form>
  </dialog>
}
