import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth'

// Halaman wajib login: belum punya token -> dialihkan ke /login
export default function RequireAuth({ children }) {
  const { sudahLogin } = useAuth()
  const lokasi = useLocation()

  if (!sudahLogin) {
    return <Navigate to="/login" replace state={{ dari: lokasi.pathname }} />
  }
  return children
}
