import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../auth'
import IlustrasiSampah from './IlustrasiSampah'
import Ikon from './Ikon'

const MENU = [
  { ke: '/', label: 'Setoran', ikon: 'setoran', akhir: true },
  { ke: '/setoran/baru', label: 'Tambah Setoran', ikon: 'plus' },
  { ke: '/pos-bank-sampah', label: 'Pos Bank Sampah', ikon: 'pos' },
]

export default function Layout() {
  const { user, memeriksa, sudahLogin, logout } = useAuth()
  const navigate = useNavigate()

  function keluar() {
    logout()
    navigate('/')
  }

  return (
    <div className="app">
      <a className="skip-link" href="#konten">
        Lewati ke isi
      </a>
      <IlustrasiSampah className="bg-art" />

      <header className="topbar">
        <Link to="/" className="brand">
          <span className="logo" aria-hidden="true">
            <Ikon nama="daun" size={22} />
          </span>
          <span className="brand-teks">
            <strong>Bank Sampah</strong>
            <small>Sistem Setoran Warga</small>
          </span>
        </Link>

        <span className="npm-chip" title="NPM tampil di setiap halaman">
          2428240099
        </span>

        <nav className="menu" aria-label="Menu utama">
          {MENU.map((m) => (
            <NavLink key={m.ke} to={m.ke} end={m.akhir}>
              <Ikon nama={m.ikon} size={16} />
              <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="akun">
          {sudahLogin ? (
            <>
              <span className="user-chip">
                <span className="avatar" aria-hidden="true">
                  {user?.username?.[0]?.toUpperCase() ?? '…'}
                </span>
                <span className="user-teks">
                  <strong>{user?.username ?? (memeriksa ? 'memeriksa…' : 'pengguna')}</strong>
                  <small className={user?.role === 'admin' ? 'peran admin' : 'peran'}>
                    {user?.role ?? '—'}
                  </small>
                </span>
              </span>
              <button className="tombol tipis kecil" type="button" onClick={keluar}>
                <Ikon nama="keluar" size={16} />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link className="tombol tipis kecil" to="/register">
                Daftar
              </Link>
              <Link className="tombol utama kecil" to="/login">
                <Ikon nama="masuk" size={16} />
                Masuk
              </Link>
            </>
          )}
        </div>
      </header>

      <main id="konten">
        <Outlet />
      </main>

      <footer className="kaki">
        <strong>Pengembangan Aplikasi Web II</strong>
        <span>Olivia Wijaya · 2428240099 · SI5B</span>
        <span>Data langsung dari API Bank Sampah (Express + MongoDB)</span>
      </footer>
    </div>
  )
}
