import { useEffect, useState } from 'react'
import api from '../api'

export default function Setoran() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api
      .get('/setoran')
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || err.message)
      )
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Memuat data setoran...</p>
  if (error) return <p className="error">Gagal: {error}</p>

  return (
    <>
      <h2>Daftar Setoran Sampah ({data.length})</h2>
      <table>
        <thead>
          <tr>
            <th>No Setoran</th>
            <th>Nasabah</th>
            <th>Jenis Sampah</th>
            <th>Berat (kg)</th>
            <th>Lokasi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((s) => (
            <tr key={s._id}>
              <td>{s.noSetoran}</td>
              <td>{s.namaNasabah}</td>
              <td>{s.jenisSampah}</td>
              <td>{s.beratKg}</td>
              <td>
                {s.lokasi?.rt ? `RT ${s.lokasi.rt}` : '-'} /{' '}
                {s.lokasi?.kelurahan || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
