import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import api from '../api'
import IlustrasiSampah from '../components/IlustrasiSampah'

const KELAS_JENIS = {
  plastik: 'plastik',
  kertas: 'kertas',
  organik: 'organik',
  logam: 'logam',
}

export default function Setoran() {
  const { state } = useLocation()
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

  const totalKg = data.reduce((jumlah, s) => jumlah + (s.beratKg || 0), 0)
  const jumlahNasabah = new Set(data.map((s) => s.namaNasabah)).size
  const jumlahPos = new Set(data.map((s) => s.posBankSampahId)).size

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">Topik 27 · Setoran Sampah</span>
          <h1>Catat setoran sampah warga, sekali input langsung rapi.</h1>
          <p>
            Data setoran per nasabah, jenis sampah, berat, dan lokasi RT.
            Seluruh angka di bawah dihitung langsung dari API.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <section className="statistik">
        <div className="kartu hijau">
          <span>Total berat</span>
          <strong>{totalKg.toLocaleString('id-ID')} kg</strong>
        </div>
        <div className="kartu">
          <span>Nasabah</span>
          <strong>{jumlahNasabah}</strong>
        </div>
        <div className="kartu">
          <span>Pos terpakai</span>
          <strong>{jumlahPos}</strong>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Daftar Setoran Sampah</h2>
          <span>{data.length} baris</span>
        </div>

        {state?.sukses && (
          <p className="sukses">Setoran {state.sukses} berhasil disimpan.</p>
        )}

        {loading && <p className="info">Memuat data setoran...</p>}
        {error && <p className="error">Gagal memuat data: {error}</p>}

        {!loading && !error && (
          <table>
            <thead>
              <tr>
                <th>No Setoran</th>
                <th>Nasabah</th>
                <th>Jenis</th>
                <th>Berat</th>
                <th>Lokasi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s._id}>
                  <td>
                    <strong>{s.noSetoran}</strong>
                  </td>
                  <td>{s.namaNasabah}</td>
                  <td>
                    <span
                      className={`badge ${
                        KELAS_JENIS[s.jenisSampah?.toLowerCase()] || 'lain'
                      }`}
                    >
                      {s.jenisSampah}
                    </span>
                  </td>
                  <td className="angka">{s.beratKg} kg</td>
                  <td>
                    {s.lokasi?.rt ? `RT ${s.lokasi.rt}` : '—'}
                    {s.lokasi?.kelurahan ? `, ${s.lokasi.kelurahan}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
