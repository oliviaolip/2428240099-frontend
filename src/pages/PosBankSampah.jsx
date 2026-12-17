import { useEffect, useState } from 'react'
import api from '../api'
import IlustrasiSampah from '../components/IlustrasiSampah'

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

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">Master Data</span>
          <h1>Pos bank sampah tempat warga menyetor.</h1>
          <p>
            Setiap setoran merujuk ke satu pos. Kode pos dipakai sebagai
            rujukan singkat di lapangan.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Daftar Pos Bank Sampah</h2>
          <span>{data.length} pos</span>
        </div>

        {loading && <p className="info">Memuat data pos...</p>}
        {error && <p className="error">Gagal memuat data: {error}</p>}

        {!loading && !error && (
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Pos</th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p._id}>
                  <td>
                    <span className="badge organik">{p.kode}</span>
                  </td>
                  <td>{p.nama}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
