import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import api from '../api'
import IlustrasiSampah from '../components/IlustrasiSampah'
import ErrorBox from '../components/ErrorBox'
import Ikon from '../components/Ikon'
import TagTugas from '../components/TagTugas'

const JENIS = ['plastik', 'kertas', 'organik', 'logam']

const AWAL = {
  noSetoran: '',
  namaNasabah: '',
  beratKg: '',
  jenisSampah: '',
  posBankSampahId: '',
  // state bersarang: satu objek berisi beberapa isian
  lokasi: { rt: '', kelurahan: '' },
}

function validasi(form) {
  const e = {}

  if (!form.noSetoran.trim()) e.noSetoran = 'No setoran wajib diisi.'
  else if (form.noSetoran.trim().length < 4) e.noSetoran = 'Minimal 4 karakter.'
  else if (!/^[A-Za-z0-9-]+$/.test(form.noSetoran.trim()))
    e.noSetoran = 'Hanya huruf, angka, dan tanda hubung.'

  if (!form.namaNasabah.trim()) e.namaNasabah = 'Nama nasabah wajib diisi.'
  else if (form.namaNasabah.trim().length < 3)
    e.namaNasabah = 'Minimal 3 karakter.'

  if (form.beratKg === '') e.beratKg = 'Berat wajib diisi.'
  else if (Number.isNaN(Number(form.beratKg))) e.beratKg = 'Berat harus angka.'
  else if (Number(form.beratKg) <= 0) e.beratKg = 'Berat harus lebih dari 0.'
  else if (Number(form.beratKg) > 1000) e.beratKg = 'Maksimal 1000 kg per setoran.'

  if (!form.jenisSampah) e.jenisSampah = 'Pilih jenis sampah.'
  if (!form.posBankSampahId) e.posBankSampahId = 'Pilih pos bank sampah.'

  // validasi khusus isian bersarang
  if (!form.lokasi.rt.trim()) e['lokasi.rt'] = 'RT wajib diisi.'
  else if (!/^[0-9]{1,3}$/.test(form.lokasi.rt.trim()))
    e['lokasi.rt'] = 'RT berupa 1–3 angka.'
  if (!form.lokasi.kelurahan.trim()) e['lokasi.kelurahan'] = 'Kelurahan wajib diisi.'

  return e
}

export default function FormSetoran() {
  const { id } = useParams() // ada id = mode ubah
  const ubahMode = Boolean(id)
  const navigate = useNavigate()

  const [pos, setPos] = useState([])
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState({})
  const [errorServer, setErrorServer] = useState(null)
  const [pesanServer, setPesanServer] = useState(null)
  const [kirim, setKirim] = useState(false)
  const [memuat, setMemuat] = useState(ubahMode)

  // opsi select dari backend
  useEffect(() => {
    api
      .get('/pos-bank-sampah')
      .then((res) => setPos(res.data))
      .catch(() => setPos([]))
  }, [])

  // mode ubah: ambil data lama (posBankSampahId sudah ter-populate -> ambil _id)
  useEffect(() => {
    if (!ubahMode) return
    api
      .get(`/setoran/${id}`)
      .then((res) => {
        const s = res.data
        setForm({
          noSetoran: s.noSetoran || '',
          namaNasabah: s.namaNasabah || '',
          beratKg: String(s.beratKg ?? ''),
          jenisSampah: s.jenisSampah || '',
          posBankSampahId: s.posBankSampahId?._id || s.posBankSampahId || '',
          lokasi: {
            rt: s.lokasi?.rt || '',
            kelurahan: s.lokasi?.kelurahan || '',
          },
        })
      })
      .catch((err) => setErrorServer(err))
      .finally(() => setMemuat(false))
  }, [id, ubahMode])

  function ubah(e) {
    const { name, value } = e.target
    setForm((lama) => ({ ...lama, [name]: value }))
    setGalat((lama) => ({ ...lama, [name]: undefined }))
  }

  // isian bersarang: hanya cabang lokasi yang diganti
  function ubahLokasi(e) {
    const { name, value } = e.target
    setForm((lama) => ({
      ...lama,
      lokasi: { ...lama.lokasi, [name]: value },
    }))
    setGalat((lama) => ({ ...lama, [`lokasi.${name}`]: undefined }))
  }

  // periksa satu isian saat pengguna pindah kolom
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

    const body = {
      ...form,
      noSetoran: form.noSetoran.trim().toUpperCase(),
      namaNasabah: form.namaNasabah.trim(),
      lokasi: {
        rt: form.lokasi.rt.trim(),
        kelurahan: form.lokasi.kelurahan.trim(),
      },
      beratKg: Number(form.beratKg),
    }

    setKirim(true)
    try {
      if (ubahMode) await api.put(`/setoran/${id}`, body)
      else await api.post('/setoran', body)
      navigate('/', {
        state: {
          sukses: ubahMode
            ? `Setoran ${body.noSetoran} berhasil diubah.`
            : `Setoran ${body.noSetoran} berhasil disimpan.`,
        },
      })
    } catch (err) {
      const r = err.response
      if (r?.status === 401) setPesanServer('Sesi habis, silakan login ulang.')
      else if (r?.status === 409) setPesanServer('No setoran sudah dipakai.')
      else setErrorServer(err)
    } finally {
      setKirim(false)
    }
  }

  if (memuat) {
    return (
      <div className="panel panel-sempit">
        <div className="skeleton-wrap" aria-hidden="true">
          <span className="skeleton" />
          <span className="skeleton" />
          <span className="skeleton" />
        </div>
        <p className="info">Memuat data setoran…</p>
      </div>
    )
  }

  return (
    <>
      <section className="hero hero-ringkas">
        <div className="hero-isi">
          <div className="tag-baris">
            <TagTugas tugas="Kuis 3">form data · validasi · state bersarang</TagTugas>
            <TagTugas tugas="Tugas 4">POST/PUT dengan token</TagTugas>
          </div>
          <span className="eyebrow">
            <Ikon nama={ubahMode ? 'ubah' : 'plus'} size={14} />
            {ubahMode ? 'Ubah setoran' : 'Setoran baru'}
          </span>
          <h1>
            {ubahMode
              ? `Ubah setoran ${form.noSetoran || ''}`
              : 'Input setoran warga.'}
          </h1>
          <p>
            Isian bertanda * wajib diisi. Lokasi disimpan sebagai satu objek
            bersarang (RT dan kelurahan) yang ikut terkirim ke API.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <div className="form-layout">
        <section className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-judul">
                <h2>{ubahMode ? 'Form Ubah Setoran' : 'Form Setoran'}</h2>
                <TagTugas tugas="Kuis 3">form + validasi</TagTugas>
                <TagTugas tugas="Tugas 4">{ubahMode ? 'PUT' : 'POST'}</TagTugas>
              </div>
              <p className="panel-sub">
                {ubahMode ? `PUT /setoran/${id}` : 'POST /setoran'}
              </p>
            </div>
            <span className="badge organik">{ubahMode ? 'mode ubah' : 'mode tambah'}</span>
          </div>

          <form className="form" onSubmit={simpan} noValidate>
            {pesanServer && (
              <div className="error" role="alert">
                <b>{pesanServer}</b>
              </div>
            )}
            <ErrorBox error={errorServer} />

            <div className="baris-dua">
              <label className="field">
                <span>
                  No Setoran <i className="wajib">*</i>
                </span>
                <input
                  name="noSetoran"
                  value={form.noSetoran}
                  onChange={ubah}
                  onBlur={() => cekBlur('noSetoran')}
                  placeholder="ST005"
                  autoComplete="off"
                  aria-invalid={Boolean(galat.noSetoran)}
                  aria-describedby="bantuan-no"
                />
                {galat.noSetoran ? (
                  <small className="pesan-galat">{galat.noSetoran}</small>
                ) : (
                  <small id="bantuan-no" className="petunjuk">
                    Huruf/angka, minimal 4 karakter. Disimpan huruf besar.
                  </small>
                )}
              </label>

              <label className="field">
                <span>
                  Nama Nasabah <i className="wajib">*</i>
                </span>
                <input
                  name="namaNasabah"
                  value={form.namaNasabah}
                  onChange={ubah}
                  onBlur={() => cekBlur('namaNasabah')}
                  placeholder="mis. Olivia Wijaya"
                  aria-invalid={Boolean(galat.namaNasabah)}
                />
                {galat.namaNasabah && (
                  <small className="pesan-galat">{galat.namaNasabah}</small>
                )}
              </label>
            </div>

            <div className="baris-dua">
              <label className="field">
                <span>
                  Berat (kg) <i className="wajib">*</i>
                </span>
                <span className="input-ikon kanan">
                  <input
                    name="beratKg"
                    inputMode="decimal"
                    value={form.beratKg}
                    onChange={ubah}
                    onBlur={() => cekBlur('beratKg')}
                    placeholder="0"
                    aria-invalid={Boolean(galat.beratKg)}
                  />
                  <span className="satuan">kg</span>
                </span>
                {galat.beratKg && (
                  <small className="pesan-galat">{galat.beratKg}</small>
                )}
              </label>

              <label className="field">
                <span>
                  Jenis Sampah <i className="wajib">*</i>
                </span>
                <select
                  name="jenisSampah"
                  value={form.jenisSampah}
                  onChange={ubah}
                  onBlur={() => cekBlur('jenisSampah')}
                  aria-invalid={Boolean(galat.jenisSampah)}
                >
                  <option value="">— pilih —</option>
                  {JENIS.map((j) => (
                    <option key={j} value={j}>
                      {j}
                    </option>
                  ))}
                </select>
                {galat.jenisSampah && (
                  <small className="pesan-galat">{galat.jenisSampah}</small>
                )}
              </label>
            </div>

            <label className="field">
              <span>
                Pos Bank Sampah <i className="wajib">*</i>
              </span>
              <select
                name="posBankSampahId"
                value={form.posBankSampahId}
                onChange={ubah}
                onBlur={() => cekBlur('posBankSampahId')}
                aria-invalid={Boolean(galat.posBankSampahId)}
              >
                <option value="">— pilih pos —</option>
                {pos.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.kode} — {p.nama}
                  </option>
                ))}
              </select>
              {galat.posBankSampahId && (
                <small className="pesan-galat">{galat.posBankSampahId}</small>
              )}
            </label>

            <fieldset className="grup">
              <legend>Lokasi (objek bersarang)</legend>
              <div className="baris-dua">
                <label className="field">
                  <span>
                    RT <i className="wajib">*</i>
                  </span>
                  <input
                    name="rt"
                    value={form.lokasi.rt}
                    onChange={ubahLokasi}
                    onBlur={() => cekBlur('lokasi.rt')}
                    placeholder="03"
                    inputMode="numeric"
                    maxLength={3}
                    aria-invalid={Boolean(galat['lokasi.rt'])}
                  />
                  {galat['lokasi.rt'] && (
                    <small className="pesan-galat">{galat['lokasi.rt']}</small>
                  )}
                </label>

                <label className="field">
                  <span>
                    Kelurahan <i className="wajib">*</i>
                  </span>
                  <input
                    name="kelurahan"
                    value={form.lokasi.kelurahan}
                    onChange={ubahLokasi}
                    onBlur={() => cekBlur('lokasi.kelurahan')}
                    placeholder="Sukarami"
                    aria-invalid={Boolean(galat['lokasi.kelurahan'])}
                  />
                  {galat['lokasi.kelurahan'] && (
                    <small className="pesan-galat">
                      {galat['lokasi.kelurahan']}
                    </small>
                  )}
                </label>
              </div>
            </fieldset>

            <div className="aksi aksi-sebar">
              <Link className="tombol tipis" to="/">
                <Ikon nama="kiri" size={16} />
                Batal
              </Link>
              <button className="tombol utama" type="submit" disabled={kirim}>
                {kirim ? 'Menyimpan…' : ubahMode ? 'Simpan Perubahan' : 'Simpan Setoran'}
              </button>
            </div>
          </form>
        </section>

        <aside className="aside-card">
          <h3>Panduan singkat</h3>
          <ul className="daftar-tips">
            <li>
              <Ikon nama="check" size={16} />
              <span>
                <b>No setoran</b> unik, dipakai sebagai identitas di lapangan.
              </span>
            </li>
            <li>
              <Ikon nama="check" size={16} />
              <span>
                <b>Berat</b> dalam kilogram, boleh desimal (contoh 2,5).
              </span>
            </li>
            <li>
              <Ikon nama="check" size={16} />
              <span>
                <b>Pos</b> diambil dari master data, bukan diketik bebas.
              </span>
            </li>
            <li>
              <Ikon nama="check" size={16} />
              <span>
                <b>Lokasi</b> dikirim sebagai <code>{'{ rt, kelurahan }'}</code> di
                dalam body setoran.
              </span>
            </li>
          </ul>
          <div className="aside-catatan">
            <Ikon nama="warning" size={16} />
            <span>Butuh login. Tanpa token, halaman ini dialihkan ke form masuk.</span>
          </div>
        </aside>
      </div>
    </>
  )
}
