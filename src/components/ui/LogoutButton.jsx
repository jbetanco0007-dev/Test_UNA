import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import Button from './Button'
import { signOut } from '../../features/auth/auth.service'

function LogoutButton() {
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Error cerrando sesión:', error)
      alert('No se pudo cerrar la sesión')
    }
  }

  return (
    <Button variant="danger" onClick={handleLogout} className="gap-2">
      <LogOut size={16} />
      Cerrar sesión
    </Button>
  )
}

export default LogoutButton