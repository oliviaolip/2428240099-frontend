import { BrowserRouter, Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Setoran from './pages/Setoran'
import PosBankSampah from './pages/PosBankSampah'
import TambahSetoran from './pages/TambahSetoran'
import Register from './pages/Register'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Setoran />} />
          <Route path="setoran/baru" element={<TambahSetoran />} />
          <Route path="pos-bank-sampah" element={<PosBankSampah />} />
          <Route path="register" element={<Register />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
