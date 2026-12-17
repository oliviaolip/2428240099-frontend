import { useEffect, useState } from 'react'
import api from '../api'

export default function PosBankSampah() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api
      .get('/pos-bank-sampah')
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || err.message)
      )
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Memuat data pos...</p>
  if (error) return <p className="error">Gagal: {error}</p>

  return (
    <>
      <h2>Daftar Pos Bank Sampah ({data.length})</h2>
      <table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama</th>
          </tr>
        </thead>
        <tbody>
          {data.map((p) => (
            <tr key={p._id}>
              <td>{p.kode}</td>
              <td>{p.nama}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
