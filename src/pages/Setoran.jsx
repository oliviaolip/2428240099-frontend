import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import api from '../api'
import { useAuth } from '../auth'
import IlustrasiSampah from '../components/IlustrasiSampah'

const KELAS_JENIS = {
  plastik: 'plastik',
  kertas: 'kertas',
  organik: 'organik',
  logam: 'logam',
}

export default function Setoran() {
  const { state } = useLocation()
  const { user, sudahLogin } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [pesanAksi, setPesanAksi] = useState(null)
  const [mode, setMode] = useState('semua') // 'semua' | 'saya'

  const muat = useCallback(async () => {
    try {
      const url = mode === 'saya' ? '/setoran/saya' : '/setoran'
      const res = await api.get(url)
      setData(res.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }, [mode])

  useEffect(() => {
    setLoading(true)
    muat()
  }, [muat])

  async function hapus(s) {
    if (!window.confirm(`Hapus setoran ${s.noSetoran}?`)) return
    setPesanAksi(null)
    try {
      await api.delete(`/setoran/${s._id}`)
      setPesanAksi(`Setoran ${s.noSetoran} dihapus.`)
      muat()
    } catch (err) {
      const r = err.response
      setPesanAksi(
        r?.status === 403
          ? 'Hapus hanya boleh dilakukan admin.'
          : r?.data?.message || err.message
      )
    }
  }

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
          <h2>{mode === 'saya' ? 'Setoran Saya' : 'Daftar Setoran Sampah'}</h2>
          <div className="tab">
            {sudahLogin && (
              <>
                <button
                  className={mode === 'semua' ? 'aktif' : ''}
                  type="button"
                  onClick={() => setMode('semua')}
                >
                  Semua orang
                </button>
                <button
                  className={mode === 'saya' ? 'aktif' : ''}
                  type="button"
                  onClick={() => setMode('saya')}
                >
                  Punya saya
                </button>
              </>
            )}
            <span>{data.length} baris</span>
          </div>
        </div>

        {state?.sukses && (
          <p className="sukses">Setoran {state.sukses} berhasil disimpan.</p>
        )}
        {pesanAksi && <p className="info-kecil">{pesanAksi}</p>}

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
                {sudahLogin && <th>Aksi</th>}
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
                  {sudahLogin && (
                    <td className="aksi-baris">
                      <Link className="tautan" to={`/setoran/${s._id}/ubah`}>
                        Ubah
                      </Link>
                      {user?.role === 'admin' && (
                        <button
                          className="tautan bahaya"
                          type="button"
                          onClick={() => hapus(s)}
                        >
                          Hapus
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
