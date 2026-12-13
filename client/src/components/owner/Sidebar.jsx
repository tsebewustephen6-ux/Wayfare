import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Plus, Car, CalendarDays, Pencil, UserRound, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { ownerMenuLinks } from '../../assets/assets'
import { notifyError, useAppContext } from '../../context/AppContext'

const icons = [LayoutDashboard, Plus, Car, CalendarDays]

export default function Sidebar() {
  const { user, api, fetchUser } = useAppContext()
  const [busy, setBusy] = useState(false)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  useEffect(() => {
    if (!image) return
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  async function updateImage() {
    if (!image) return
    const form = new FormData()
    form.append('image', image)
    setBusy(true)
    try {
      const { data } = await api.post('/api/owner/update-image', form)
      await fetchUser()
      setImage(null)
      setPreview('')
      toast.success(data.message)
    } catch (error) {
      notifyError(error)
    } finally {
      setBusy(false)
    }
  }

  return <aside className="owner-sidebar"><div className="owner-profile">
    <label className="profile-image" title="Update profile image">
      {image && preview ? <img src={preview} alt="Selected profile preview" /> : user.image ? <img src={user.image} alt="" /> : <UserRound size={30} />}
      <span><Pencil size={14} /></span>
      <input type="file" aria-label="Update profile image" accept="image/jpeg,image/png,image/webp" onChange={event => {
        if (event.target.files[0]) setImage(event.target.files[0])
        event.target.value = ''
      }} disabled={busy} />
    </label>
    {image && <button className="icon-button text-button" aria-label="Save profile image" title="Save profile image" onClick={updateImage} disabled={busy}><Check size={19} /></button>}
    <strong>{user.name}</strong>
  </div>
  <nav aria-label="Owner">{ownerMenuLinks.map(([name, path], index) => {
    const Icon = icons[index]
    return <NavLink to={path} key={path} end title={name} aria-label={name}><Icon size={22} /><span>{name}</span></NavLink>
  })}</nav></aside>
}
