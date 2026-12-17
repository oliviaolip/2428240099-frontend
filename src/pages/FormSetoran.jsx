import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import api from '../api'
import IlustrasiSampah from '../components/IlustrasiSampah'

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

  if (!form.namaNasabah.trim()) e.namaNasabah = 'Nama nasabah wajib diisi.'
  else if (form.namaNasabah.trim().length < 3) e.namaNasabah = 'Minimal 3 karakter.'

  if (form.beratKg === '') e.beratKg = 'Berat wajib diisi.'
  else if (Number.isNaN(Number(form.beratKg))) e.beratKg = 'Berat harus angka.'
  else if (Number(form.beratKg) <= 0) e.beratKg = 'Berat harus lebih dari 0.'

  if (!form.jenisSampah) e.jenisSampah = 'Pilih jenis sampah.'
  if (!form.posBankSampahId) e.posBankSampahId = 'Pilih pos bank sampah.'

  // validasi khusus isian bersarang
  if (!form.lokasi.rt.trim()) e['lokasi.rt'] = 'RT wajib diisi.'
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
      .catch((err) =>
        setPesanServer(err.response?.data?.message || err.message)
      )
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

  async function simpan(e) {
    e.preventDefault()
    const salah = validasi(form)
    setGalat(salah)
    setPesanServer(null)
    if (Object.keys(salah).length > 0) return

    const body = {
      ...form,
      noSetoran: form.noSetoran.trim(),
      namaNasabah: form.namaNasabah.trim(),
      beratKg: Number(form.beratKg),
    }

    setKirim(true)
    try {
      if (ubahMode) await api.put(`/setoran/${id}`, body)
      else await api.post('/setoran', body)
      navigate('/', {
        state: {
          sukses: ubahMode
            ? `${body.noSetoran} berhasil diubah`
            : body.noSetoran,
        },
      })
    } catch (err) {
      const r = err.response
      if (r?.status === 401) setPesanServer('Sesi habis, silakan login ulang.')
      else if (r?.status === 409) setPesanServer('No setoran sudah dipakai.')
      else
        setPesanServer(
          r?.data?.detail?.join(', ') || r?.data?.message || err.message
        )
    } finally {
      setKirim(false)
    }
  }

  if (memuat) return <p className="info">Memuat data setoran...</p>

  return (
    <>
      <section className="hero hero-ringkas">
        <div>
          <span className="eyebrow">Tugas 4 · {ubahMode ? 'Ubah' : 'Tambah'}</span>
          <h1>{ubahMode ? `Ubah setoran ${form.noSetoran}` : 'Input setoran baru.'}</h1>
          <p>
            Isian wajib bertanda *. Lokasi disimpan sebagai satu objek bersarang
            (RT dan kelurahan) yang ikut terkirim ke API.
          </p>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <section className="panel panel-sempit">
        <div className="panel-head">
          <h2>{ubahMode ? 'Form Ubah Setoran' : 'Form Setoran'}</h2>
          <span>{ubahMode ? `PUT /setoran/${id}` : 'POST /setoran'}</span>
        </div>

        <form className="form" onSubmit={simpan} noValidate>
          {pesanServer && <p className="error">{pesanServer}</p>}

          <label className="field">
            <span>No Setoran *</span>
            <input
              name="noSetoran"
              value={form.noSetoran}
              onChange={ubah}
              placeholder="ST005"
              aria-invalid={Boolean(galat.noSetoran)}
            />
            {galat.noSetoran && <small className="pesan-galat">{galat.noSetoran}</small>}
          </label>

          <label className="field">
            <span>Nama Nasabah *</span>
            <input
              name="namaNasabah"
              value={form.namaNasabah}
              onChange={ubah}
              placeholder="mis. Olivia Wijaya"
              aria-invalid={Boolean(galat.namaNasabah)}
            />
            {galat.namaNasabah && (
              <small className="pesan-galat">{galat.namaNasabah}</small>
            )}
          </label>

          <div className="baris-dua">
            <label className="field">
              <span>Berat (kg) *</span>
              <input
                name="beratKg"
                inputMode="decimal"
                value={form.beratKg}
                onChange={ubah}
                placeholder="0"
                aria-invalid={Boolean(galat.beratKg)}
              />
              {galat.beratKg && <small className="pesan-galat">{galat.beratKg}</small>}
            </label>

            <label className="field">
              <span>Jenis Sampah *</span>
              <select
                name="jenisSampah"
                value={form.jenisSampah}
                onChange={ubah}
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
            <span>Pos Bank Sampah *</span>
            <select
              name="posBankSampahId"
              value={form.posBankSampahId}
              onChange={ubah}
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
            <legend>Lokasi</legend>
            <div className="baris-dua">
              <label className="field">
                <span>RT *</span>
                <input
                  name="rt"
                  value={form.lokasi.rt}
                  onChange={ubahLokasi}
                  placeholder="03"
                  aria-invalid={Boolean(galat['lokasi.rt'])}
                />
                {galat['lokasi.rt'] && (
                  <small className="pesan-galat">{galat['lokasi.rt']}</small>
                )}
              </label>

              <label className="field">
                <span>Kelurahan *</span>
                <input
                  name="kelurahan"
                  value={form.lokasi.kelurahan}
                  onChange={ubahLokasi}
                  placeholder="Sukarami"
                  aria-invalid={Boolean(galat['lokasi.kelurahan'])}
                />
                {galat['lokasi.kelurahan'] && (
                  <small className="pesan-galat">{galat['lokasi.kelurahan']}</small>
                )}
              </label>
            </div>
          </fieldset>

          <div className="aksi">
            <button className="tombol" type="submit" disabled={kirim}>
              {kirim ? 'Menyimpan...' : ubahMode ? 'Simpan Perubahan' : 'Simpan Setoran'}
            </button>
          </div>
        </form>
      </section>
    </>
  )
}
