import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyError, useAppContext } from '../context/AppContext'

export default function Newsletter() {
  const { api } = useAppContext()
  const [busy, setBusy] = useState(false)
  async function subscribe(event) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    try {
      await api.post('/api/newsletter/subscribe', { email: new FormData(form).get('email').trim() })
      form.reset()
      toast.success('You’re subscribed.')
    } catch (error) { notifyError(error) } finally { setBusy(false) }
  }
  return <section className="my-16 grid gap-5 border-y border-border py-8 sm:grid-cols-2 sm:items-center">
    <div><h2 className="editorial text-2xl">New vehicles, in your inbox.</h2><p className="mt-1 text-sm text-ink-muted">Get updates when the fleet grows.</p></div>
    <form onSubmit={subscribe} className="flex gap-2"><input aria-label="Email address" name="email" type="email" className="field" placeholder="Your email address" required /><button disabled={busy} className="primary gap-2">{busy && <LoaderCircle size={14} className="animate-spin" />}Subscribe</button></form>
  </section>
}
