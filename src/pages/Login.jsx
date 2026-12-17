import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth'
import IlustrasiSampah from '../components/IlustrasiSampah'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [galat, setGalat] = useState({})
  const [pesan, setPesan] = useState(null)
  const [kirim, setKirim] = useState(false)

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
    try {
      await login(form.username.trim(), form.password)
      navigate(state?.dari || '/', { replace: true })
    } catch (err) {
      const r = err.response
      setPesan(
        r?.status === 401
          ? 'Username atau password salah.'
          : r?.data?.message || err.message
      )
    } finally {
      setKirim(false)
    }
  }

  return (
    <>
      <section className="hero hero-ringkas">
        <div>
          <span className="eyebrow">Tugas 4 · JWT</span>
          <h1>Masuk untuk mengelola data.</h1>
          <p>
            Token disimpan di localStorage dan dikirim otomatis sebagai header
            <code> Authorization: Bearer</code>.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <section className="panel panel-sempit">
        <div className="panel-head">
          <h2>Form Login</h2>
          <span>POST /auth/login</span>
        </div>

        <form className="form" onSubmit={simpan} noValidate>
          {pesan && <p className="error">{pesan}</p>}
          {state?.dari && (
            <p className="info-kecil">
              Halaman {state.dari} wajib login. Silakan masuk dulu.
            </p>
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
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={ubah}
              placeholder="password"
              aria-invalid={Boolean(galat.password)}
            />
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
