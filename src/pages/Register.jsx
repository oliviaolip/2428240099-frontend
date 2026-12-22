import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import api from '../api'
import IlustrasiSampah from '../components/IlustrasiSampah'
import ErrorBox from '../components/ErrorBox'
import Ikon from '../components/Ikon'
import TagTugas from '../components/TagTugas'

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

const TINGKAT = ['Lemah', 'Cukup', 'Kuat', 'Sangat kuat']

function kekuatan(password) {
  if (!password) return 0
  let skor = 0
  if (password.length >= 8) skor += 1
  if (password.length >= 12) skor += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) skor += 1
  if (/\d/.test(password)) skor += 1
  if (/[^A-Za-z0-9]/.test(password)) skor += 1
  return Math.min(4, skor)
}

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', konfirmasi: '' })
  const [galat, setGalat] = useState({})
  const [errorServer, setErrorServer] = useState(null)
  const [pesanServer, setPesanServer] = useState(null)
  const [kirim, setKirim] = useState(false)
  const [lihat, setLihat] = useState({ password: false, konfirmasi: false })

  const skor = kekuatan(form.password)

  function ubah(e) {
    const { name, value } = e.target
    setForm((lama) => ({ ...lama, [name]: value }))
    setGalat((lama) => ({ ...lama, [name]: undefined }))
  }

  function cekBlur(kunci) {
    const salah = validasi(form)
    setGalat((lama) => ({ ...lama, [kunci]: salah[kunci] }))
  }

  async function simpan(e) {
    e.preventDefault()
    const salah = validasi(form)
    setGalat(salah)
    setPesanServer(null)
    setErrorServer(null)
    if (Object.keys(salah).length > 0) return

    setKirim(true)
    try {
      await api.post('/auth/register', {
        username: form.username.trim(),
        password: form.password,
      })
      // register tidak memberi token -> lanjut login dengan username terisi
      navigate('/login', { state: { terdaftar: form.username.trim() } })
    } catch (err) {
      const r = err.response
      if (r?.status === 409)
        setPesanServer('Username sudah dipakai, coba yang lain.')
      else setErrorServer(err)
    } finally {
      setKirim(false)
    }
  }

  return (
    <>
      <section className="hero hero-ringkas">
        <div className="hero-isi">
          <div className="tag-baris">
            <TagTugas tugas="Kuis 3">form register · validasi klien</TagTugas>
          </div>
          <span className="eyebrow">
            <Ikon nama="nasabah" size={14} /> Akun petugas
          </span>
          <h1>Buat akun petugas bank sampah.</h1>
          <p>
            Semua isian diperiksa di browser sebelum dikirim: panjang minimal,
            pola karakter, dan konfirmasi password.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <div className="auth-layout">
        <section className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-judul">
                <h2>Form Register</h2>
                <TagTugas tugas="Kuis 3">validasi klien</TagTugas>
              </div>
              <p className="panel-sub">POST /auth/register · validasi sisi klien</p>
            </div>
          </div>

          <form className="form" onSubmit={simpan} noValidate>
            {pesanServer && (
              <div className="error" role="alert">
                <b>{pesanServer}</b>
              </div>
            )}
            <ErrorBox error={errorServer} />

            <label className="field">
              <span>
                Username <i className="wajib">*</i>
              </span>
              <input
                name="username"
                value={form.username}
                onChange={ubah}
                onBlur={() => cekBlur('username')}
                placeholder="mis. olivia"
                autoComplete="username"
                aria-invalid={Boolean(galat.username)}
              />
              {galat.username ? (
                <small className="pesan-galat">{galat.username}</small>
              ) : (
                <small className="petunjuk">
                  3+ karakter: huruf, angka, titik, atau garis bawah.
                </small>
              )}
            </label>

            <label className="field">
              <span>
                Password <i className="wajib">*</i>
              </span>
              <span className="input-ikon">
                <input
                  type={lihat.password ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={ubah}
                  onBlur={() => cekBlur('password')}
                  placeholder="minimal 8 karakter"
                  autoComplete="new-password"
                  aria-invalid={Boolean(galat.password)}
                />
                <button
                  type="button"
                  className="lihat"
                  onClick={() => setLihat((l) => ({ ...l, password: !l.password }))}
                  aria-label={lihat.password ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  <Ikon nama="mata" size={17} />
                </button>
              </span>
              {galat.password && (
                <small className="pesan-galat">{galat.password}</small>
              )}
              {form.password && (
                <span className={`kekuatan tingkat-${skor}`}>
                  <span className="meter">
                    {[1, 2, 3, 4].map((n) => (
                      <i key={n} className={n <= skor ? 'isi' : ''} />
                    ))}
                  </span>
                  <small>{TINGKAT[Math.max(0, skor - 1)]}</small>
                </span>
              )}
            </label>

            <label className="field">
              <span>
                Konfirmasi password <i className="wajib">*</i>
              </span>
              <span className="input-ikon">
                <input
                  type={lihat.konfirmasi ? 'text' : 'password'}
                  name="konfirmasi"
                  value={form.konfirmasi}
                  onChange={ubah}
                  onBlur={() => cekBlur('konfirmasi')}
                  placeholder="ulangi password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(galat.konfirmasi)}
                />
                <button
                  type="button"
                  className="lihat"
                  onClick={() =>
                    setLihat((l) => ({ ...l, konfirmasi: !l.konfirmasi }))
                  }
                  aria-label={
                    lihat.konfirmasi
                      ? 'Sembunyikan konfirmasi password'
                      : 'Tampilkan konfirmasi password'
                  }
                >
                  <Ikon nama="mata" size={17} />
                </button>
              </span>
              {galat.konfirmasi && (
                <small className="pesan-galat">{galat.konfirmasi}</small>
              )}
            </label>

            <div className="aksi aksi-sebar">
              <Link className="tombol tipis" to="/login">
                Sudah punya akun? Masuk
              </Link>
              <button className="tombol utama" type="submit" disabled={kirim}>
                {kirim ? 'Mengirim…' : 'Daftar'}
              </button>
            </div>
          </form>
        </section>

        <aside className="aside-card">
          <h3>Kenapa perlu akun?</h3>
          <ul className="daftar-tips">
            <li>
              <Ikon nama="check" size={16} />
              <span>Mencatat setoran atas namamu sendiri.</span>
            </li>
            <li>
              <Ikon nama="check" size={16} />
              <span>Melihat tab <b>Punya saya</b> di daftar setoran.</span>
            </li>
            <li>
              <Ikon nama="check" size={16} />
              <span>Admin bisa menghapus setoran; user hanya menambah & mengubah.</span>
            </li>
          </ul>
          <div className="aside-catatan">
            <Ikon nama="warning" size={16} />
            <span>Peran ditentukan server. Body <code>{'{ role }'}</code> diabaikan.</span>
          </div>
        </aside>
      </div>
    </>
  )
}
