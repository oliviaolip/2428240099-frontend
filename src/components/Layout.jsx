import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../auth'
import IlustrasiSampah from './IlustrasiSampah'

export default function Layout() {
  const { user, sudahLogin, logout } = useAuth()
  const navigate = useNavigate()

  function keluar() {
    logout()
    navigate('/')
  }

  return (
    <div className="app">
      {/* gambar latar */}
      <IlustrasiSampah className="bg-art" />

      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path
                d="M4 20c0-8 6-14 16-15 0 10-6 16-14 16H4z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span>
            <strong>Bank Sampah</strong>
            <small>Sistem Setoran Warga</small>
          </span>
        </div>

        <nav className="menu">
          <NavLink to="/" end>
            Setoran
          </NavLink>
          <NavLink to="/setoran/baru">Tambah Setoran</NavLink>
          <NavLink to="/pos-bank-sampah">Pos Bank Sampah</NavLink>
          {!sudahLogin && <NavLink to="/register">Daftar</NavLink>}
        </nav>

        <span className="user-chip">
          {sudahLogin ? (
            <>
              {user ? `${user.username} · ${user.role}` : 'memeriksa sesi...'}
              {' · '}
              <button className="tautan" type="button" onClick={keluar}>
                Keluar
              </button>
            </>
          ) : (
            <NavLink className="tautan" to="/login">
              Masuk
            </NavLink>
          )}
        </span>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="kaki">
        Pengembangan Aplikasi Web II · Bank Sampah · Olivia Wijaya 2428240099
      </footer>
    </div>
  )
}
