import { BrowserRouter, Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Setoran from './pages/Setoran'
import PosBankSampah from './pages/PosBankSampah'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Setoran />} />
          <Route path="pos-bank-sampah" element={<PosBankSampah />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
