import { BrowserRouter, Routes, Route } from 'react-router'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import Setoran from './pages/Setoran'
import PosBankSampah from './pages/PosBankSampah'
import FormSetoran from './pages/FormSetoran'
import Register from './pages/Register'
import Login from './pages/Login'

export default function App() {
  return (
    <BrowserRouter>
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
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
