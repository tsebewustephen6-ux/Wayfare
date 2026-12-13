import { Brand } from '../Navbar'
import { useAppContext } from '../../context/AppContext'

export default function Navbar() {
  const { user } = useAppContext()
  return <header className="owner-nav"><Brand /><span>Welcome, {user.name}</span></header>
}
