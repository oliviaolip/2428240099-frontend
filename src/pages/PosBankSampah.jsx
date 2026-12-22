import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import api from '../api'
import { useAuth } from '../auth'
import { useApi } from '../useApi'
import IlustrasiSampah from '../components/IlustrasiSampah'
import ErrorBox from '../components/ErrorBox'
import Toast from '../components/Toast'
import Ikon from '../components/Ikon'
import TagTugas from '../components/TagTugas'

const angka = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
const AWAL_POS = { kode: '', nama: '' }

function validasiPos(form) {
  const e = {}
  if (!form.kode.trim()) e.kode = 'Kode wajib diisi.'
  else if (!/^[A-Za-z0-9]{2,6}$/.test(form.kode.trim()))
    e.kode = '2–6 huruf/angka, tanpa spasi.'
  if (!form.nama.trim()) e.nama = 'Nama pos wajib diisi.'
  else if (form.nama.trim().length < 3) e.nama = 'Minimal 3 karakter.'
  return e
}

export default function PosBankSampah() {
  const { user } = useAuth()
  const admin = user?.role === 'admin'

  const {
    data: pos,
    error,
    loading,
    reload: muatPos,
  } = useApi('/pos-bank-sampah')
  const { data: setoran, reload: muatSetoran } = useApi('/setoran')

  const [buka, setBuka] = useState(false)
  const [form, setForm] = useState(AWAL_POS)
  const [galat, setGalat] = useState({})
  const [pesan, setPesan] = useState(null)
  const [kirim, setKirim] = useState(false)
  const [toast, setToast] = useState(null)
  const dialog = useRef(null)
  const tutupToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (buka && !d.open) d.showModal()
    if (!buka && d.open) d.close()
  }, [buka])

  const ringkas = new Map()
  for (const s of Array.isArray(setoran) ? setoran : []) {
    const id =
      typeof s.posBankSampahId === 'object' && s.posBankSampahId
        ? s.posBankSampahId._id
        : s.posBankSampahId
    const lama = ringkas.get(id) || { jumlah: 0, kg: 0 }
    ringkas.set(id, {
      jumlah: lama.jumlah + 1,
      kg: lama.kg + Number(s.beratKg || 0),
    })
  }

  const daftar = Array.isArray(pos) ? pos : []
  const maks = Math.max(1, ...daftar.map((p) => ringkas.get(p._id)?.kg || 0))

  function bukaDialog() {
    setForm(AWAL_POS)
    setGalat({})
    setPesan(null)
    setBuka(true)
  }

  function ubah(e) {
    const { name, value } = e.target
    setForm((lama) => ({ ...lama, [name]: value }))
    setGalat((lama) => ({ ...lama, [name]: undefined }))
    setPesan(null)
  }

  async function simpan(e) {
    e.preventDefault()
    const salah = validasiPos(form)
    setGalat(salah)
    setPesan(null)
    if (Object.keys(salah).length > 0) return

    setKirim(true)
    try {
      const kode = form.kode.trim().toUpperCase()
      await api.post('/pos-bank-sampah', { kode, nama: form.nama.trim() })
      setBuka(false)
      setToast({ pesan: `Pos ${kode} ditambahkan.`, jenis: 'sukses' })
      muatPos()
      muatSetoran()
    } catch (err) {
      const status = err.response?.status
      setPesan(
        status === 403
          ? 'Hanya admin yang boleh menambah pos.'
          : status === 409
            ? 'Kode pos sudah dipakai, pilih kode lain.'
            : err.response?.data?.message || err.message,
      )
    } finally {
      setKirim(false)
    }
  }

  return (
    <>
      <section className="hero hero-ringkas">
        <div className="hero-isi">
          <div className="tag-baris">
            <TagTugas tugas="Kuis 2">routing · data API</TagTugas>
            <TagTugas tugas="Tugas 4">admin bisa tambah pos</TagTugas>
          </div>
          <span className="eyebrow">
            <Ikon nama="pos" size={14} /> Master data
          </span>
          <h1>Titik setor warga, dalam satu tampilan.</h1>
          <p>
            Setiap setoran merujuk ke satu pos. Kode pos dipakai sebagai rujukan
            singkat di lapangan.
          </p>
          <div className="aksi-hero">
            <Link className="tombol tipis" to="/">
              <Ikon nama="setoran" size={18} />
              Lihat setoran
            </Link>
            {admin && (
              <button className="tombol utama" type="button" onClick={bukaDialog}>
                <Ikon nama="plus" size={18} />
                Tambah Pos
              </button>
            )}
          </div>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <ErrorBox error={error} />

      {loading && (
        <div className="pos-grid" aria-hidden="true">
          <span className="skeleton kartu" />
          <span className="skeleton kartu" />
        </div>
      )}

      {!loading && !error && (
        <section className="pos-grid" aria-label="Daftar pos bank sampah">
          {daftar.map((p) => {
            const r = ringkas.get(p._id) || { jumlah: 0, kg: 0 }
            return (
              <article className="kartu pos-kartu" key={p._id}>
                <div className="pos-kepala">
                  <span className="pos-kode">{p.kode}</span>
                  <span className="pos-bulat" aria-hidden="true">
                    <Ikon nama="pos" size={20} />
                  </span>
                </div>
                <h2>{p.nama}</h2>
                <p className="redup">
                  {r.jumlah > 0
                    ? `${r.jumlah} setoran tercatat di pos ini.`
                    : 'Belum ada setoran di pos ini.'}
                </p>
                <div className="pos-meta">
                  <span>
                    <Ikon nama="timbangan" size={16} />
                    {angka.format(r.kg)} kg
                  </span>
                  <span>
                    <Ikon nama="setoran" size={16} />
                    {r.jumlah} setoran
                  </span>
                </div>
                <div className="bar besar">
                  <span
                    className="organik"
                    style={{ width: `${Math.max(3, (r.kg / maks) * 100)}%` }}
                  />
                </div>
              </article>
            )
          })}

          {daftar.length === 0 && (
            <div className="kosong panel">
              <Ikon nama="pos" size={30} />
              <b>Belum ada pos bank sampah.</b>
              <p className="redup">
                {admin
                  ? 'Tambahkan pos pertama supaya setoran bisa dicatat.'
                  : 'Pos dibuat oleh admin. Hubungi admin bank sampah.'}
              </p>
              {admin && (
                <button className="tombol utama" type="button" onClick={bukaDialog}>
                  <Ikon nama="plus" size={16} />
                  Tambah Pos
                </button>
              )}
            </div>
          )}
        </section>
      )}

      <dialog
        ref={dialog}
        className="dialog"
        onCancel={(e) => {
          e.preventDefault()
          setBuka(false)
        }}
        onClose={() => setBuka(false)}
      >
        <form className="dialog-form" onSubmit={simpan} noValidate>
          <h2>Tambah pos bank sampah</h2>
          <p className="dialog-isi">
            Pos baru langsung muncul di pilihan form setoran. Hanya admin yang
            bisa menambah.
          </p>

          {pesan && (
            <div className="error" role="alert">
              <b>{pesan}</b>
            </div>
          )}

          <label className="field">
            <span>
              Kode Pos <i className="wajib">*</i>
            </span>
            <input
              name="kode"
              value={form.kode}
              onChange={ubah}
              placeholder="POS03"
              maxLength={6}
              autoComplete="off"
              aria-invalid={Boolean(galat.kode)}
            />
            {galat.kode ? (
              <small className="pesan-galat">{galat.kode}</small>
            ) : (
              <small className="petunjuk">2–6 huruf/angka, disimpan huruf besar.</small>
            )}
          </label>

          <label className="field">
            <span>
              Nama Pos <i className="wajib">*</i>
            </span>
            <input
              name="nama"
              value={form.nama}
              onChange={ubah}
              placeholder="mis. Pos Sukarami"
              aria-invalid={Boolean(galat.nama)}
            />
            {galat.nama && <small className="pesan-galat">{galat.nama}</small>}
          </label>

          <div className="aksi-dialog">
            <button
              type="button"
              className="tombol tipis"
              onClick={() => setBuka(false)}
              disabled={kirim}
            >
              Batal
            </button>
            <button type="submit" className="tombol utama" disabled={kirim}>
              {kirim ? 'Menyimpan...' : 'Simpan Pos'}
            </button>
          </div>
        </form>
      </dialog>

      <Toast pesan={toast?.pesan} jenis={toast?.jenis} onTutup={tutupToast} />
    </>
  )
}
