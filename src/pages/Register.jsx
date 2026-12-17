import { useState } from 'react'
import { useNavigate } from 'react-router'
import api from '../api'
import IlustrasiSampah from '../components/IlustrasiSampah'

// Validasi sisi klien: kembalikan objek { namaField: pesan }
function validasi(form) {
  const e = {}

  if (!form.username.trim()) e.username = 'Username wajib diisi.'
  else if (form.username.trim().length < 3)
    e.username = 'Username minimal 3 karakter.'
  else if (!/^[a-zA-Z0-9._]+$/.test(form.username))
    e.username = 'Hanya huruf, angka, titik, dan garis bawah.'

  if (!form.password) e.password = 'Password wajib diisi.'
  else if (form.password.length < 8) e.password = 'Password minimal 8 karakter.'

  if (!form.konfirmasi) e.konfirmasi = 'Konfirmasi password wajib diisi.'
  else if (form.konfirmasi !== form.password)
    e.konfirmasi = 'Konfirmasi tidak sama dengan password.'

  return e
}

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', konfirmasi: '' })
  const [galat, setGalat] = useState({})
  const [pesanServer, setPesanServer] = useState(null)
  const [kirim, setKirim] = useState(false)

  function ubah(e) {
    const { name, value } = e.target
    setForm((lama) => ({ ...lama, [name]: value }))
    setGalat((lama) => ({ ...lama, [name]: undefined }))
  }

  async function simpan(e) {
    e.preventDefault()
    const salah = validasi(form)
    setGalat(salah)
    setPesanServer(null)
    if (Object.keys(salah).length > 0) return

    setKirim(true)
    try {
      await api.post('/auth/register', {
        username: form.username.trim(),
        password: form.password,
      })
      navigate('/setoran/baru', { state: { terdaftar: form.username } })
    } catch (err) {
      const r = err.response
      if (r?.status === 409) setPesanServer('Username sudah dipakai, coba yang lain.')
      else setPesanServer(r?.data?.message || err.message)
    } finally {
      setKirim(false)
    }
  }

  return (
    <>
      <section className="hero hero-ringkas">
        <div>
          <span className="eyebrow">Kuis 3 · Form Register</span>
          <h1>Buat akun petugas bank sampah.</h1>
          <p>
            Semua isian diperiksa di browser sebelum dikirim: panjang minimal,
            pola karakter, dan konfirmasi password.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <section className="panel panel-sempit">
        <div className="panel-head">
          <h2>Form Register</h2>
          <span>validasi sisi klien</span>
        </div>

        <form className="form" onSubmit={simpan} noValidate>
          {pesanServer && <p className="error">{pesanServer}</p>}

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
              placeholder="minimal 8 karakter"
              aria-invalid={Boolean(galat.password)}
            />
            {galat.password && <small className="pesan-galat">{galat.password}</small>}
          </label>

          <label className="field">
            <span>Konfirmasi password *</span>
            <input
              type="password"
              name="konfirmasi"
              value={form.konfirmasi}
              onChange={ubah}
              placeholder="ulangi password"
              aria-invalid={Boolean(galat.konfirmasi)}
            />
            {galat.konfirmasi && (
              <small className="pesan-galat">{galat.konfirmasi}</small>
            )}
          </label>

          <div className="aksi">
            <button className="tombol" type="submit" disabled={kirim}>
              {kirim ? 'Mengirim...' : 'Daftar'}
            </button>
          </div>
        </form>
      </section>
    </>
  )
}
