import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth'
import IlustrasiSampah from '../components/IlustrasiSampah'
import ErrorBox from '../components/ErrorBox'
import Ikon from '../components/Ikon'
import TagTugas from '../components/TagTugas'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [form, setForm] = useState({
    username: state?.terdaftar || '',
    password: '',
  })
  const [galat, setGalat] = useState({})
  const [pesan, setPesan] = useState(null)
  const [errorServer, setErrorServer] = useState(null)
  const [kirim, setKirim] = useState(false)
  const [lihat, setLihat] = useState(false)

  function ubah(e) {
    const { name, value } = e.target
    setForm((lama) => ({ ...lama, [name]: value }))
    setGalat((lama) => ({ ...lama, [name]: undefined }))
  }

  async function simpan(e) {
    e.preventDefault()
    const salah = {}
    if (!form.username.trim()) salah.username = 'Username wajib diisi.'
    if (!form.password) salah.password = 'Password wajib diisi.'
    setGalat(salah)
    if (Object.keys(salah).length > 0) return

    setKirim(true)
    setPesan(null)
    setErrorServer(null)
    try {
      await login(form.username.trim(), form.password)
      navigate(state?.dari || '/', { replace: true })
    } catch (err) {
      if (err.response?.status === 401) {
        setPesan('Username atau password salah.')
      } else {
        setErrorServer(err)
      }
    } finally {
      setKirim(false)
    }
  }

  return (
    <>
      <section className="hero hero-ringkas">
        <div className="hero-isi">
          <div className="tag-baris">
            <TagTugas tugas="Tugas 4">login JWT · token localStorage</TagTugas>
          </div>
          <span className="eyebrow">
            <Ikon nama="masuk" size={14} /> Autentikasi JWT
          </span>
          <h1>Masuk untuk mengelola data.</h1>
          <p>
            Token JWT disimpan di localStorage dan dikirim otomatis sebagai
            header <code>Authorization: Bearer …</code> di setiap permintaan.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <section className="panel panel-sempit">
        <div className="panel-head">
          <div>
            <div className="panel-judul">
              <h2>Form Login</h2>
              <TagTugas tugas="Tugas 4">POST /auth/login</TagTugas>
            </div>
            <p className="panel-sub">Token disimpan di localStorage</p>
          </div>
        </div>

        <form className="form" onSubmit={simpan} noValidate>
          {pesan && (
            <div className="error" role="alert">
              <b>{pesan}</b>
            </div>
          )}
          <ErrorBox error={errorServer} />
          {state?.dari && !state?.terdaftar && (
            <div className="info-kecil">
              Halaman <b>{state.dari}</b> wajib login. Silakan masuk dulu.
            </div>
          )}
          {state?.terdaftar && (
            <div className="sukses">
              Akun <b>{state.terdaftar}</b> berhasil dibuat. Masuk untuk lanjut.
            </div>
          )}

          <label className="field">
            <span>Username *</span>
            <input
              name="username"
              value={form.username}
              onChange={ubah}
              placeholder="mis. olivia"
              aria-invalid={Boolean(galat.username)}
            />
            {galat.username && <small className="pesan-galat">{galat.username}</small>}
          </label>

          <label className="field">
            <span>Password *</span>
            <span className="input-ikon">
              <input
                type={lihat ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={ubah}
                placeholder="password"
                autoComplete="current-password"
                aria-invalid={Boolean(galat.password)}
              />
              <button
                type="button"
                className="lihat"
                onClick={() => setLihat((l) => !l)}
                aria-label={lihat ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                <Ikon nama="mata" size={17} />
              </button>
            </span>
            {galat.password && <small className="pesan-galat">{galat.password}</small>}
          </label>

          <div className="aksi aksi-sebar">
            <button className="tombol" type="submit" disabled={kirim}>
              {kirim ? 'Memeriksa...' : 'Masuk'}
            </button>
            <Link className="tautan" to="/register">
              Belum punya akun? Daftar
            </Link>
          </div>
        </form>
      </section>
    </>
  )
}
