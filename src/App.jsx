import { useEffect } from 'react'
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from 'react-router'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import Setoran from './pages/Setoran'
import PosBankSampah from './pages/PosBankSampah'
import FormSetoran from './pages/FormSetoran'
import Register from './pages/Register'
import Login from './pages/Login'

// Pindah halaman -> kembali ke atas.
function KeAtas() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function TidakDitemukan() {
  return (
    <section className="panel kosong-panel">
      <span className="eyebrow">404</span>
      <h1>Halaman tidak ditemukan.</h1>
      <p className="redup">Alamat yang kamu buka tidak ada di aplikasi ini.</p>
      <Link className="tombol utama" to="/">
        Kembali ke daftar setoran
      </Link>
    </section>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <KeAtas />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Setoran />} />
          <Route path="pos-bank-sampah" element={<PosBankSampah />} />
          <Route path="register" element={<Register />} />
          <Route path="login" element={<Login />} />

          {/* halaman wajib login */}
          <Route
            path="setoran/baru"
            element={
              <RequireAuth>
                <FormSetoran />
              </RequireAuth>
            }
          />
          <Route
            path="setoran/:id/ubah"
            element={
              <RequireAuth>
                <FormSetoran />
              </RequireAuth>
            }
          />
          <Route path="*" element={<TidakDitemukan />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
